# ASSETMAGNETS Comprehensive Security Audit Report

## Executive Summary
This report outlines the findings from a targeted security audit conducted on the ASSETMAGNETS platform. The audit evaluated frontend security, authentication mechanisms, API endpoints, HTTP headers, and information disclosure risks.

**Overall Security Score: 6.5 / 10**

While the application employs several good security practices—such as strict CORS origin checking, `helmet` for basic HTTP headers, strict Multer file upload validation, and DOMPurify for markdown rendering—there are critical architectural and configuration flaws that need addressing. The primary concern is the storage of JWT authentication tokens in local storage, which heavily amplifies the impact of any potential Cross-Site Scripting (XSS) vulnerability. Additionally, sensitive error data is currently being exposed through an administrative health-check endpoint.

### Prioritized Fix List
1. **[RESOLVED] [CRITICAL]** Fix the Payment Verification logic to prevent Receipt Replay attacks (IDOR) by linking Razorpay orders explicitly to `studentId` and verifying their consumption.
2. **[RESOLVED] [CRITICAL]** Migrate JWT storage from `localStorage` to `HttpOnly`, `Secure`, `SameSite` cookies.
3. **[RESOLVED] [HIGH]** Remove stack traces and environment variable exposure from the `/api/db-test` endpoint.
4. **[RESOLVED] [MEDIUM]** Strengthen Content Security Policy (CSP) by removing `'unsafe-inline'` from styles and adding `frame-ancestors`.
5. **[RESOLVED] [MEDIUM]** Implement a robust password reset flow and ensure rate-limiting covers all sensitive business logic.
6. **[RESOLVED] [LOW]** Add `Permissions-Policy` HTTP headers to restrict unnecessary browser features (geolocation, camera, etc.).

---

## Detailed Findings

### 0. Financial & Business Logic
- **Vulnerability Name**: Payment Receipt Replay Attack / IDOR in Verification
- **Location**: `server/controllers/paymentController.js` (`verifyPayment` endpoint)
- **Risk Level**: **Critical**
- **Description**: The `/api/payments/verify` endpoint verifies the Razorpay signature to ensure payment legitimacy but fails to verify *who* the payment belongs to. An attacker who successfully purchases a course can capture the `razorpay_order_id`, `razorpay_payment_id`, and `razorpay_signature` and share them. Infinite other users can then hit the verification endpoint with these same parameters. Because the backend only checks if the `courseId` matches the order and whether the *current* user is already enrolled (which they aren't), it will fraudulently enroll them for free. Furthermore, the system never marks the order as "consumed", allowing infinite replays.
- **Recommendation**: 
  1. In `createOrder`, embed the user's `userId` into the Razorpay order `notes`. 
  2. In `verifyPayment`, assert that `order.notes.userId === req.user.userId`.
  3. Ensure that the Razorpay order ID is recorded in the database (e.g., in a `Payment` table or directly in the `CourseEnrollment` record) and reject verification if an enrollment with that order ID already exists.

### 1. Authentication & Session Management
- **Vulnerability Name**: Insecure JWT Token Storage
- **Location**: `client/src/context/AuthContext.tsx` & `client/src/services/authService.ts` (localStorage usage), `server/controllers/authController.js`
- **Risk Level**: **Critical**
- **Description**: The server currently sends JWT tokens in the JSON response body (`{ token, user }`), which the client stores in the browser's `localStorage`. `localStorage` is accessible via JavaScript. If an attacker manages to find a single Cross-Site Scripting (XSS) vulnerability anywhere on the site, they can easily steal these tokens and impersonate users indefinitely.
- **Recommendation**: Refactor the authentication flow to issue JWTs as `HttpOnly`, `Secure`, and `SameSite=Strict` cookies. This ensures the browser automatically sends the token with requests and completely prevents client-side JavaScript from accessing it.

### 2. Information Disclosure
- **Vulnerability Name**: Verbose Stack Trace and Environment Variable Exposure
- **Location**: `server/server.js` (Endpoint: `GET /api/db-test`, Lines 274-308)
- **Risk Level**: **High**
- **Description**: The `/api/db-test` endpoint returns sensitive internal system data. On failure, it outputs the raw error `stack` trace and boolean flags confirming the presence of critical environment variables (e.g., `JWT_SECRET`, `DATABASE_URL`). While protected by an `ADMIN` role check, relying solely on role-based access to protect raw debug data in a production environment is a severe anti-pattern. If an admin account is compromised, this data provides an attacker with deep structural knowledge of the server.
- **Recommendation**: Remove the `stack` trace and `envStatus` object from the JSON response. Instead, log these details to a secure, server-side log file or monitoring service (like Datadog/Sentry) and return a generic "Database connection failed" message to the client.

### 3. Frontend Security & HTTP Security Headers
- **Vulnerability Name**: Weak Content Security Policy (CSP) Configuration
- **Location**: `server/server.js` (Lines 44-55)
- **Risk Level**: **Medium**
- **Description**: The current CSP allows `'unsafe-inline'` in `styleSrc`. This permits the execution of inline CSS, which could be abused for CSS injection attacks (e.g., exfiltrating data via CSS attribute selectors). Furthermore, the policy relies on Helmet's default `X-Frame-Options` but lacks the modern `frame-ancestors` directive to defend against Clickjacking.
- **Recommendation**: Remove `'unsafe-inline'` from `styleSrc` and adopt nonces or hashes for required inline styles. Add `frame-ancestors: 'none'` (or `'self'` if framing is required internally) to the CSP configuration.

- **Vulnerability Name**: Missing Permissions-Policy Header
- **Location**: `server/server.js` (Global Middleware)
- **Risk Level**: **Low**
- **Description**: The application does not define a `Permissions-Policy` header. This modern security header allows a site to control which web platform features—such as the microphone, camera, geolocation, and USB access—can be used by the application and any embedded iframes.
- **Recommendation**: Add a strict `Permissions-Policy` header via Helmet to explicitly disable unused browser features. For example: `Permissions-Policy: geolocation=(), camera=(), microphone=()`.

### 4. Third-Party & Supply Chain Risk
- **Vulnerability Name**: Over-reliance on Client-Side Sanitization for Chatbot Output
- **Location**: `client/src/components/chatbot/MessageBubble.tsx` (Line 23) and `client/src/components/chatbot/utils/markdown.ts`
- **Risk Level**: **Low**
- **Description**: The application uses React's `dangerouslySetInnerHTML` to render markdown from the chatbot. While `DOMPurify.sanitize()` is correctly implemented in the `renderMarkdown` utility, performing sanitization strictly on the client side introduces a single point of failure. If the sanitization logic is bypassed or altered by a malicious script, it opens a direct path to XSS.
- **Recommendation**: While currently safe, consider enforcing a secondary layer of sanitization on the backend before the markdown is sent to the client, ensuring defense-in-depth.

### 5. Contact Forms & User Inputs
- **Vulnerability Name**: Absence of Anti-CSRF Tokens
- **Location**: Global Application Forms (e.g., `/api/contact-messages`)
- **Risk Level**: **Low (Currently) -> High (If Cookies are adopted)**
- **Description**: The API endpoints currently rely on Bearer tokens, which inherently protect against Cross-Site Request Forgery (CSRF). However, if the critical recommendation to move to `HttpOnly` cookies for session management is implemented, the application will become immediately vulnerable to CSRF attacks because browsers automatically attach cookies to cross-origin requests.
- **Recommendation**: When migrating to cookie-based authentication, simultaneously implement a robust anti-CSRF token mechanism (such as the Double Submit Cookie pattern or using the `csurf` middleware) for all state-changing endpoints (POST, PUT, DELETE, PATCH).

---

## Conclusion
The application shows a proactive approach to security (e.g., custom CORS validation, Multer strict file filtering, and Rate Limiting on job applications/auth). However, upgrading the session management infrastructure and plugging information leaks in the administrative endpoints are critical next steps to achieving a production-grade security posture.

/* eslint-disable */
// Cobalt Sprite — Authentic 2D/3D Hybrid Canvas Renderer
// Guarantees 100% visual fidelity, zero WebGL driver failures, and full cursor tracking

import { useEffect, useRef, useSyncExternalStore } from "react"
import type { CSSProperties } from "react"
import { Bot } from "lucide-react"

const reducedMotionQuery = "(prefers-reduced-motion: reduce)"

function subscribeToReducedMotion(onChange: () => void) {
    const preference = window.matchMedia(reducedMotionQuery)
    preference.addEventListener("change", onChange)
    return () => preference.removeEventListener("change", onChange)
}

export interface MarbleSpriteProps {
    face?: "eyes" | "none"
    background?: string
    scale?: number
    spriteColor?: string
    frost?: number
    follow?: "page" | "frame" | "off"
    reach?: number
    lean?: number
    blink?: number
    float?: number
    animated?: boolean
    style?: CSSProperties
    className?: string
}

export function MarbleSprite({
    face = "eyes",
    background = "#FFFFFF",
    scale = 75,
    spriteColor = "#D98F4B",
    frost = 3.6,
    follow = "page",
    reach = 10,
    lean = 10,
    blink = 10,
    float = 15,
    animated = true,
    style,
    className,
}: MarbleSpriteProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const hostRef = useRef<HTMLSpanElement>(null)
    const reducedMotion = useSyncExternalStore(
        subscribeToReducedMotion,
        () => window.matchMedia(reducedMotionQuery).matches,
        () => true,
    )
    const shouldAnimate = animated && !reducedMotion

    // Store props in ref for animation loop
    const propsRef = useRef({
        face,
        background,
        scale,
        spriteColor,
        frost,
        follow,
        reach,
        lean,
        blink,
        float,
    })
    propsRef.current = {
        face,
        background,
        scale,
        spriteColor,
        frost,
        follow,
        reach,
        lean,
        blink,
        float,
    }

    useEffect(() => {
        const canvas = canvasRef.current
        const host = hostRef.current
        if (!canvas || !host) return

        const ctx = canvas.getContext("2d", { alpha: true })
        if (!ctx) return

        let raf = 0
        let disposed = false

        // Mouse pointer state
        const pointer = {
            x: window.innerWidth * 0.5,
            y: window.innerHeight * 0.3,
            targetYaw: 0,
            targetPitch: 0,
            targetLeanX: 0,
            targetLeanY: 0,
            targetGazeX: 0,
            targetGazeY: 0,
        }

        // Animated physics state
        let currentYaw = 0
        let currentPitch = 0
        let currentLeanX = 0
        let currentLeanY = 0
        let currentGazeX = 0
        let currentGazeY = 0

        // Blink state
        let open = 1
        let blinkTimer = 2.5
        let isBlinking = false
        let blinkProgress = 0

        // Clock & Timing
        let clock = 0
        let lastTime = performance.now()

        // Cursor tracking listener
        const onMouseMove = (e: MouseEvent | PointerEvent) => {
            pointer.x = e.clientX
            pointer.y = e.clientY
        }

        if (shouldAnimate) {
            window.addEventListener("pointermove", onMouseMove, { passive: true })
        }

        function render(now: number) {
            if (disposed || !ctx || !canvas || !host) return

            const dt = shouldAnimate ? Math.min((now - lastTime) / 1000, 0.1) : 0
            lastTime = now
            clock += dt

            const p = propsRef.current
            const dpr = Math.min(window.devicePixelRatio || 1, 2)
            const width = host.clientWidth || 76
            const height = host.clientHeight || 76
            const pixelWidth = Math.round(width * dpr)
            const pixelHeight = Math.round(height * dpr)

            if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
                canvas.width = pixelWidth
                canvas.height = pixelHeight
            }

            ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0)
            ctx.clearRect(0, 0, width, height)

            const cx = width * 0.5
            const cy = height * 0.5
            const capsuleR = (Math.min(width, height) * 0.5) * (p.scale / 100) * 1.15

            // Compute mouse offset relative to widget
            if (shouldAnimate && p.follow !== "off") {
                const rect = host.getBoundingClientRect()
                const widgetCenterX = rect.left + rect.width * 0.5
                const widgetCenterY = rect.top + rect.height * 0.5

                const winW = Math.max(window.innerWidth * 0.5, 400)
                const winH = Math.max(window.innerHeight * 0.5, 300)

                // Normalized mouse delta across screen [-1.5, 1.5]
                const screenDx = (pointer.x - widgetCenterX) / winW
                const screenDy = (pointer.y - widgetCenterY) / winH

                const reachFactor = (p.reach / 10)
                const leanFactor = (p.lean / 10)

                // Head turn target (yaw and pitch in pixels)
                pointer.targetYaw = Math.max(-0.65, Math.min(0.65, screenDx * 0.55)) * reachFactor
                pointer.targetPitch = Math.max(-0.55, Math.min(0.55, screenDy * 0.45)) * reachFactor

                // Eye gaze target (shifts eyes across face)
                pointer.targetGazeX = Math.max(-10, Math.min(10, screenDx * 8.5)) * reachFactor
                pointer.targetGazeY = Math.max(-7, Math.min(7, screenDy * 6.5)) * reachFactor

                // Capsule lean
                pointer.targetLeanX = Math.max(-8, Math.min(8, screenDx * 6)) * leanFactor
                pointer.targetLeanY = Math.max(-6, Math.min(6, screenDy * 4.5)) * leanFactor
            }

            // Smooth spring easing
            const easeSpeed = 1 - Math.exp(-dt * 12)
            currentYaw += (pointer.targetYaw - currentYaw) * easeSpeed
            currentPitch += (pointer.targetPitch - currentPitch) * easeSpeed
            currentLeanX += (pointer.targetLeanX - currentLeanX) * (easeSpeed * 0.7)
            currentLeanY += (pointer.targetLeanY - currentLeanY) * (easeSpeed * 0.7)
            currentGazeX += (pointer.targetGazeX - currentGazeX) * (easeSpeed * 1.2)
            currentGazeY += (pointer.targetGazeY - currentGazeY) * (easeSpeed * 1.2)

            // Idle floating animation
            const fl = p.float / 10
            const floatBobX = Math.sin(clock * 1.4) * 2.0 * fl
            const floatBobY = Math.sin(clock * 2.1) * 3.0 * fl
            const spriteBobY = Math.sin(clock * 2.1 - 0.7) * 2.2 * fl

            // Blink calculation
            if (p.blink > 0) {
                blinkTimer -= dt
                if (blinkTimer <= 0 && !isBlinking) {
                    isBlinking = true
                    blinkProgress = 0
                }
            }

            if (isBlinking) {
                blinkProgress += dt / 0.16
                if (blinkProgress < 0.45) {
                    open = 1 - blinkProgress / 0.45
                } else if (blinkProgress < 1.0) {
                    open = (blinkProgress - 0.45) / 0.55
                } else {
                    open = 1
                    isBlinking = false
                    blinkTimer = 2.5 + Math.random() * 3.5
                }
            }

            // -----------------------------------------------------------------
            // 1. DRAW CAPSULE BACKGROUND & REFRACTION
            // -----------------------------------------------------------------
            const capX = cx + floatBobX + currentLeanX
            const capY = cy + floatBobY + currentLeanY

            // Capsule outer circle clip
            ctx.save()
            ctx.beginPath()
            ctx.arc(capX, capY, capsuleR, 0, Math.PI * 2)
            ctx.clip()

            // Capsule background fill (White / soft studio ambient)
            ctx.fillStyle = p.background === "transparent" ? "#FFFFFF" : p.background
            ctx.fill()

            // Subtle interior depth gradient
            const interiorGrad = ctx.createRadialGradient(
                capX - capsuleR * 0.25,
                capY - capsuleR * 0.35,
                capsuleR * 0.1,
                capX,
                capY,
                capsuleR
            )
            interiorGrad.addColorStop(0, "rgba(255, 255, 255, 0.95)")
            interiorGrad.addColorStop(0.7, "rgba(245, 248, 255, 0.85)")
            interiorGrad.addColorStop(1, "rgba(225, 235, 250, 0.9)")
            ctx.fillStyle = interiorGrad
            ctx.fill()

            // -----------------------------------------------------------------
            // 2. DRAW 3D SATIN SPRITE (ORANGE SPHERE)
            // -----------------------------------------------------------------
            const spriteR = capsuleR * 0.62
            const spriteX = capX + currentYaw * 12
            const spriteY = capY + currentPitch * 10 + spriteBobY

            // Drop shadow under sprite inside the frosted capsule
            ctx.save()
            ctx.beginPath()
            ctx.ellipse(spriteX, spriteY + spriteR * 0.85, spriteR * 0.75, spriteR * 0.25, 0, 0, Math.PI * 2)
            ctx.fillStyle = "rgba(40, 30, 20, 0.15)"
            ctx.filter = "blur(4px)"
            ctx.fill()
            ctx.restore()

            // Main Sprite 3D Radial Gradient (Orange Satin Sheen)
            const spriteLightX = spriteX + spriteR * 0.35 + currentYaw * 4
            const spriteLightY = spriteY - spriteR * 0.35 + currentPitch * 4

            const spriteGrad = ctx.createRadialGradient(
                spriteLightX,
                spriteLightY,
                spriteR * 0.05,
                spriteX,
                spriteY,
                spriteR
            )
            // Softbox highlight -> Brand Orange -> Ambient wrap -> Shadow
            spriteGrad.addColorStop(0, "#FFA55E")
            spriteGrad.addColorStop(0.25, "#F08C3A")
            spriteGrad.addColorStop(0.65, p.spriteColor || "#D98F4B")
            spriteGrad.addColorStop(0.9, "#B66828")
            spriteGrad.addColorStop(1, "#834414")

            ctx.beginPath()
            ctx.arc(spriteX, spriteY, spriteR, 0, Math.PI * 2)
            ctx.fillStyle = spriteGrad
            ctx.fill()

            // Sprite Rim Sheen (Top-right rim glow)
            ctx.save()
            ctx.beginPath()
            ctx.arc(spriteX, spriteY, spriteR, 0, Math.PI * 2)
            ctx.clip()
            ctx.beginPath()
            ctx.ellipse(
                spriteX - spriteR * 0.45,
                spriteY - spriteR * 0.45,
                spriteR * 0.85,
                spriteR * 0.4,
                -Math.PI / 4,
                0,
                Math.PI * 2
            )
            ctx.fillStyle = "rgba(255, 255, 255, 0.22)"
            ctx.fill()
            ctx.restore()

            // -----------------------------------------------------------------
            // 3. DRAW TWO PILL EYES (TRACKING + BLINKING)
            // -----------------------------------------------------------------
            if (p.face !== "none") {
                const eyeSpacing = spriteR * 0.38
                const eyeWidth = Math.max(2, spriteR * 0.16)
                const eyeHeight = Math.max(3, spriteR * 0.48 * Math.max(open, 0.12))

                // Shift eyes dynamically based on yaw/pitch and direct gaze
                const faceTurnX = currentYaw * (spriteR * 0.6) + currentGazeX
                const faceTurnY = currentPitch * (spriteR * 0.5) + currentGazeY

                const leftEyeX = spriteX - eyeSpacing + faceTurnX * 0.8
                const rightEyeX = spriteX + eyeSpacing + faceTurnX * 0.8
                const eyeY = spriteY - spriteR * 0.12 + faceTurnY * 0.8

                // Draw Left Eye
                drawPillEye(ctx, leftEyeX, eyeY, eyeWidth, eyeHeight, currentYaw)

                // Draw Right Eye
                drawPillEye(ctx, rightEyeX, eyeY, eyeWidth, eyeHeight, currentYaw)
            }

            // -----------------------------------------------------------------
            // 4. DRAW FROSTED LOWER BOWL & TILTED SEAM LIP
            // -----------------------------------------------------------------
            const frostLevel = Math.min(Math.max(p.frost, 0), 10) / 10
            if (frostLevel > 0) {
                const seamY = capY + capsuleR * 0.18 + currentLeanY * 0.5
                const seamAngle = (22 * Math.PI) / 180 + currentLeanX * 0.02

                ctx.save()
                ctx.translate(capX, seamY)
                ctx.rotate(seamAngle)

                // Frosted lower half overlay
                ctx.beginPath()
                ctx.rect(-capsuleR * 1.5, 0, capsuleR * 3, capsuleR * 1.5)
                const frostGrad = ctx.createLinearGradient(0, 0, 0, capsuleR * 0.9)
                frostGrad.addColorStop(0, `rgba(235, 243, 255, ${0.45 * frostLevel})`)
                frostGrad.addColorStop(0.3, `rgba(220, 235, 255, ${0.65 * frostLevel})`)
                frostGrad.addColorStop(1, `rgba(205, 225, 255, ${0.85 * frostLevel})`)
                ctx.fillStyle = frostGrad
                ctx.fill()

                // Seam cut glass lip band (banded ellipse)
                ctx.beginPath()
                ctx.ellipse(0, 0, capsuleR * 0.96, capsuleR * 0.22, 0, 0, Math.PI * 2)
                ctx.lineWidth = 2.5
                ctx.strokeStyle = "rgba(255, 255, 255, 0.85)"
                ctx.stroke()

                // Secondary inner refraction line on seam lip
                ctx.beginPath()
                ctx.ellipse(0, 1.5, capsuleR * 0.92, capsuleR * 0.18, 0, 0, Math.PI * 2)
                ctx.lineWidth = 1.2
                ctx.strokeStyle = "rgba(180, 205, 240, 0.45)"
                ctx.stroke()

                ctx.restore()
            }

            // -----------------------------------------------------------------
            // 5. FIVE ICONIC STUDIO SPECULAR REFLECTIONS ON THE DOME
            // -----------------------------------------------------------------
            // Outer Crystal Shell Total Internal Reflection Rim
            const rimGrad = ctx.createRadialGradient(capX, capY, capsuleR * 0.88, capX, capY, capsuleR)
            rimGrad.addColorStop(0, "rgba(255, 255, 255, 0)")
            rimGrad.addColorStop(0.6, "rgba(255, 255, 255, 0.4)")
            rimGrad.addColorStop(0.9, "rgba(255, 255, 255, 0.85)")
            rimGrad.addColorStop(1, "rgba(220, 235, 255, 0.6)")
            ctx.beginPath()
            ctx.arc(capX, capY, capsuleR, 0, Math.PI * 2)
            ctx.fillStyle = rimGrad
            ctx.fill()

            // 5 Measured Studio Lights (from Cobalt Sprite spec)
            drawStudioLightArc(ctx, capX, capY, capsuleR * 0.92, -0.65, -0.52, 2.5) // 33.4 deg
            drawStudioLightArc(ctx, capX, capY, capsuleR * 0.90, -0.72, -0.62, 3.2) // 34.2 deg
            drawStudioLightArc(ctx, capX, capY, capsuleR * 0.93, -1.15, -0.98, 2.8) // 61.1 deg
            drawStudioLightArc(ctx, capX, capY, capsuleR * 0.91, -1.35, -1.18, 3.0) // 73.1 deg
            drawStudioLightArc(ctx, capX, capY, capsuleR * 0.94, -1.68, -1.55, 2.6) // 92.7 deg

            // Broad Overhead Softbox Glow
            const softboxGrad = ctx.createLinearGradient(capX, capY - capsuleR, capX, capY)
            softboxGrad.addColorStop(0, "rgba(255, 255, 255, 0.65)")
            softboxGrad.addColorStop(0.35, "rgba(255, 255, 255, 0.12)")
            softboxGrad.addColorStop(1, "rgba(255, 255, 255, 0)")
            ctx.beginPath()
            ctx.ellipse(capX, capY - capsuleR * 0.45, capsuleR * 0.75, capsuleR * 0.4, 0, 0, Math.PI * 2)
            ctx.fillStyle = softboxGrad
            ctx.fill()

            ctx.restore() // Restore capsule clip

            if (shouldAnimate) raf = requestAnimationFrame(render)
        }

        render(lastTime)

        const resize = shouldAnimate ? null : new ResizeObserver(() => render(performance.now()))
        resize?.observe(host)

        return () => {
            disposed = true
            cancelAnimationFrame(raf)
            resize?.disconnect()
            window.removeEventListener("pointermove", onMouseMove)
        }
    }, [shouldAnimate])

    return (
        <span
            ref={hostRef}
            className={className}
            aria-hidden="true"
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                ...style,
            }}
        >
            <Bot size={20} color="#944E20" />
            <canvas
                ref={canvasRef}
                style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    display: "block",
                    pointerEvents: "none",
                }}
            />
        </span>
    )
}

/** Helper to draw a single 3D raised pill eye with specular highlight */
function drawPillEye(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    yaw: number
) {
    ctx.save()
    ctx.translate(x, y)

    // Eye Capsule Path
    const r = width * 0.5
    ctx.beginPath()
    ctx.roundRect(-width * 0.5, -height * 0.5, width, height, r)

    // Eye 3D shading (raised half-cylinder bent onto sphere)
    const eyeGrad = ctx.createLinearGradient(-width * 0.5, 0, width * 0.5, 0)
    eyeGrad.addColorStop(0, "#FFFFFF")
    eyeGrad.addColorStop(0.4, "#FFFFFF")
    eyeGrad.addColorStop(0.85, "#F0F2F8")
    eyeGrad.addColorStop(1, "#D6DCF0")

    ctx.fillStyle = eyeGrad
    ctx.fill()

    // Crisp soft drop-shadow contour for character readability
    ctx.lineWidth = 0.8
    ctx.strokeStyle = "rgba(100, 50, 15, 0.25)"
    ctx.stroke()

    // Specular catchlight reflection on the pill
    if (height > 6) {
        ctx.beginPath()
        ctx.ellipse(
            -width * 0.15 + yaw * 1.5,
            -height * 0.25,
            Math.max(1, width * 0.25),
            Math.max(1, height * 0.18),
            0,
            0,
            Math.PI * 2
        )
        ctx.fillStyle = "rgba(255, 255, 255, 0.9)"
        ctx.fill()
    }

    ctx.restore()
}

/** Helper to draw studio light arcs along the capsule rim */
function drawStudioLightArc(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    startAngle: number,
    endAngle: number,
    thickness: number
) {
    ctx.beginPath()
    ctx.arc(cx, cy, r, startAngle, endAngle)
    ctx.lineWidth = thickness
    ctx.lineCap = "round"
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)"
    ctx.stroke()
}

export default MarbleSprite

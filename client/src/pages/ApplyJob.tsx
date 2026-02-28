import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Button } from '../components/ui';
import { API_BASE_URL } from '../config';

export default function ApplyJob() {
    const { jobId } = useParams<{ jobId: string }>();
    const navigate = useNavigate();

    const [resumeUrl, setResumeUrl] = useState('');
    const [coverLetter, setCoverLetter] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const token = localStorage.getItem('auth_token');

        try {
            const res = await fetch(`${API_BASE_URL}/api/job-applications`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    jobId,
                    resumeUrl,
                    coverLetter
                })
            });
            

            if (!res.ok) {
                throw new Error('Failed to apply');
            }

            alert('Application submitted successfully!');

            // ✅ Redirect to Home Page
            navigate('/', { replace: true });

        } catch (err) {
            alert('Failed to submit application');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-xl bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg"
            >
                <h2 className="text-2xl font-bold mb-6 text-black dark:text-white">
                    Apply for this Job
                </h2>

                <label className="block mb-4">
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                        Resume URL
                    </span>
                    <input
                        type="url"
                        required
                        className="mt-1 w-full border rounded px-3 py-2 dark:bg-gray-900 dark:text-white"
                        placeholder="https://drive.google.com/..."
                        value={resumeUrl}
                        onChange={e => setResumeUrl(e.target.value)}
                    />
                </label>

                <label className="block mb-6">
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                        Cover Letter
                    </span>
                    <textarea
                        rows={5}
                        required
                        className="mt-1 w-full border rounded px-3 py-2 dark:bg-gray-900 dark:text-white"
                        placeholder="Write a short cover letter..."
                        value={coverLetter}
                        onChange={e => setCoverLetter(e.target.value)}
                    />
                </label>

                <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                >
                    {loading ? 'Submitting...' : 'Submit Application'}
                </Button>
            </form>
        </div>
    );
}

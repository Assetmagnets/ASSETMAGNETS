import { useParams, useNavigate } from 'react-router-dom';
import { useState, useRef } from 'react';
import { Button } from '../components/ui';
import { API_BASE_URL } from '../config';
import { UploadCloud, FileText, CheckCircle2, X } from 'lucide-react';

export default function ApplyJob() {
    const { jobId } = useParams<{ jobId: string }>();
    const navigate = useNavigate();

    const [resumeFile, setResumeFile] = useState<File | null>(null);
    const [firstName, setFirstName] = useState('');
    const [middleName, setMiddleName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [loading, setLoading] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    
    // Create a ref for the file input
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const handleFile = (file: File) => {
        const allowedTypes = [
            'application/pdf', 
            'application/msword', 
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];
        if (allowedTypes.includes(file.type)) {
            setResumeFile(file);
        } else {
            alert("Please upload a valid PDF or Word Document.");
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };
    
    const removeFile = () => {
        setResumeFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!resumeFile) {
            alert("Please provide your resume file.");
            return;
        }
        
        setLoading(true);

        const token = localStorage.getItem('auth_token');
        const formData = new FormData();
        formData.append('jobId', jobId ?? '');
        
        // Compile contact info into the existing database field "coverLetter"
        const compiledDetails = `Name: ${firstName} ${middleName ? middleName + ' ' : ''}${lastName}
Email: ${email}
Contact Number: ${phone}`;
        
        formData.append('coverLetter', compiledDetails);
        formData.append('resume', resumeFile);

        try {
            const res = await fetch(`${API_BASE_URL}/api/job-applications`, {
                method: 'POST',
                headers: {
                    // Do NOT set Content-Type here; let the browser define the boundary automatically with FormData.
                    Authorization: `Bearer ${token}`
                },
                body: formData
            });

            const data = await res.json();

            if (!res.ok || !data.success) {
                throw new Error(data.message || 'Failed to apply');
            }

            alert('Application submitted successfully!');

            // ✅ Redirect to Home Page
            navigate('/', { replace: true });

        } catch (err: any) {
            alert(err.message || 'Failed to submit application');
        } finally {
            setLoading(false);
        }
    };

    const inputClasses = "w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-3 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all shadow-sm";

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4 py-12">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-2xl bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700"
            >
                <div className="mb-8 text-center">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                        Apply for this Job
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400">
                        Submit your details and resume below.
                    </p>
                </div>

                <div className="space-y-6">
                    {/* Personal Details Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                First Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                className={inputClasses}
                                placeholder="E.g. John"
                                value={firstName}
                                onChange={e => setFirstName(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                Middle Name
                            </label>
                            <input
                                type="text"
                                className={inputClasses}
                                placeholder="Optional"
                                value={middleName}
                                onChange={e => setMiddleName(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                Last Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                className={inputClasses}
                                placeholder="E.g. Doe"
                                value={lastName}
                                onChange={e => setLastName(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                Email Address <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                required
                                className={inputClasses}
                                placeholder="john.doe@example.com"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                Contact Number <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="tel"
                                required
                                className={inputClasses}
                                placeholder="+1 234 567 8900"
                                value={phone}
                                onChange={e => setPhone(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Resume Upload Dropzone */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                            Resume (PDF, DOCX) <span className="text-red-500">*</span>
                        </label>
                        {!resumeFile ? (
                            <div 
                                className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 cursor-pointer 
                                    ${dragActive ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/10' : 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}
                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <input 
                                    ref={fileInputRef}
                                    type="file" 
                                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                    className="hidden" 
                                    onChange={handleChange}
                                />
                                <div className="flex flex-col items-center justify-center space-y-3">
                                    <div className={`p-3 rounded-full ${dragActive ? 'bg-orange-100 dark:bg-orange-900/30' : 'bg-gray-100 dark:bg-gray-700'}`}>
                                        <UploadCloud className={`w-8 h-8 ${dragActive ? 'text-orange-600' : 'text-gray-500 dark:text-gray-400'}`} />
                                    </div>
                                    <div>
                                        <p className="text-gray-700 dark:text-gray-300 font-medium">
                                            <span className="text-orange-600 dark:text-orange-400 hover:underline">Click to upload</span> or drag and drop
                                        </p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                            PDF or DOCX (Max 5MB)
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center justify-between p-4 bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800 rounded-xl">
                                <div className="flex items-center space-x-3">
                                    <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                                        <FileText className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                                    </div>
                                    <div className="text-left w-64 md:w-80 overflow-hidden">
                                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                            {resumeFile.name}
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            {(resumeFile.size / 1024 / 1024).toFixed(2)} MB
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <CheckCircle2 className="w-5 h-5 text-green-500 hidden sm:block" />
                                    <button 
                                        type="button" 
                                        onClick={(e) => { e.stopPropagation(); removeFile(); }}
                                        className="p-1 text-gray-500 hover:text-red-500 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors"
                                        title="Remove file"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-700">
                    <Button
                        type="submit"
                        disabled={loading || !resumeFile}
                        className={`w-full py-3.5 rounded-xl font-semibold text-lg transition-all duration-300 ${
                            loading || !resumeFile 
                            ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed' 
                            : 'bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600 text-white shadow-lg shadow-orange-500/30'
                        }`}
                    >
                        {loading ? 'Submitting Application...' : 'Submit Application'}
                    </Button>
                </div>
            </form>
        </div>
    );
}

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

    const inputClasses = "w-full border border-warm-border rounded-xl px-4 py-3 bg-white text-charcoal focus:bg-white focus:ring-2 focus:ring-brand/20 focus:border-brand outline-none transition-all shadow-sm text-sm";

    return (
        <div className="account-screen min-h-screen text-charcoal flex items-start justify-center px-4 py-12">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-2xl bg-white p-8 sm:p-10 rounded-2xl shadow-sm border border-warm-border"
            >
                <div className="reading-header mb-8">
                    <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-charcoal mb-2">
                        Submit Your Application
                    </h1>
                    <p className="text-xs sm:text-sm text-slateText">
                        Provide your details and upload your latest resume to apply.
                    </p>
                </div>

                <div className="space-y-6">
                    {/* Personal Details Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-charcoal mb-1.5 uppercase tracking-wider">
                                First Name <span className="text-functional-error">*</span>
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
                            <label className="block text-xs font-bold text-charcoal mb-1.5 uppercase tracking-wider">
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
                            <label className="block text-xs font-bold text-charcoal mb-1.5 uppercase tracking-wider">
                                Last Name <span className="text-functional-error">*</span>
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-charcoal mb-1.5 uppercase tracking-wider">
                                Email Address <span className="text-functional-error">*</span>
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
                            <label className="block text-xs font-bold text-charcoal mb-1.5 uppercase tracking-wider">
                                Contact Number <span className="text-functional-error">*</span>
                            </label>
                            <input
                                type="tel"
                                required
                                className={inputClasses}
                                placeholder="+91 97772 95707"
                                value={phone}
                                onChange={e => setPhone(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Resume Upload Dropzone */}
                    <div>
                        <label className="block text-xs font-bold text-charcoal mb-1.5 uppercase tracking-wider">
                            Resume (PDF, DOCX) <span className="text-functional-error">*</span>
                        </label>
                        {!resumeFile ? (
                            <div 
                                className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 cursor-pointer 
                                    ${dragActive ? 'border-brand bg-brand-50' : 'border-warm-border hover:bg-warm-bg/70'}`}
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
                                    <div className={`p-3 rounded-full ${dragActive ? 'bg-brand-50' : 'bg-warm-sand'}`}>
                                        <UploadCloud className={`w-8 h-8 ${dragActive ? 'text-brand' : 'text-slateText'}`} />
                                    </div>
                                    <div>
                                        <p className="text-charcoal font-medium text-sm">
                                            <span className="text-brand font-semibold hover:underline">Click to upload</span> or drag and drop
                                        </p>
                                        <p className="text-xs text-slateText mt-1">
                                            PDF or DOCX (Max 5MB)
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center justify-between p-4 bg-brand-50 border border-brand-200/80 rounded-xl">
                                <div className="flex items-center space-x-3">
                                    <div className="p-2 bg-white rounded-lg border border-brand-200/50">
                                        <FileText className="w-5 h-5 text-brand" />
                                    </div>
                                    <div className="text-left w-64 md:w-80 overflow-hidden">
                                        <p className="text-xs sm:text-sm font-semibold text-charcoal truncate">
                                            {resumeFile.name}
                                        </p>
                                        <p className="text-[11px] text-slateText">
                                            {(resumeFile.size / 1024 / 1024).toFixed(2)} MB
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <CheckCircle2 className="w-5 h-5 text-functional-success hidden sm:block" />
                                    <button 
                                        type="button" 
                                        onClick={(e) => { e.stopPropagation(); removeFile(); }}
                                        className="p-1 text-slateText hover:text-functional-error hover:bg-white rounded-full transition-colors"
                                        title="Remove file"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-warm-border">
                    <Button
                        type="submit"
                        disabled={loading || !resumeFile}
                        className={`w-full py-3 rounded-xl font-heading font-bold text-xs uppercase tracking-wider transition-all duration-300 ${
                            loading || !resumeFile 
                            ? 'bg-warm-sand text-slateText cursor-not-allowed' 
                            : 'bg-brand hover:bg-brand-600 text-white shadow-sm'
                        }`}
                    >
                        {loading ? 'Submitting Application...' : 'Submit Application'}
                    </Button>
                </div>
            </form>
        </div>
    );
}

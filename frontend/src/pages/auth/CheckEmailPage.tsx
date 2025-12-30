import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Mail, ArrowLeft, RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { motion } from 'framer-motion';

export default function CheckEmailPage() {
    const location = useLocation();
    const email = location.state?.email;

    const [resending, setResending] = useState(false);
    const [resent, setResent] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleResendEmail = async () => {
        if (!email) return;

        setResending(true);
        setError(null);

        const { error: resendError } = await supabase.auth.resend({
            type: 'signup',
            email: email,
        });

        if (resendError) {
            setError(resendError.message);
        } else {
            setResent(true);
            setTimeout(() => setResent(false), 3000);
        }

        setResending(false);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-md w-full p-8 bg-white rounded-2xl shadow-xl border border-gray-100"
            >
                {/* Icon */}
                <div className="flex justify-center mb-6">
                    <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
                        <Mail className="w-10 h-10 text-blue-600" />
                    </div>
                </div>

                {/* Title */}
                <h2 className="text-3xl font-bold text-gray-800 text-center mb-3">
                    Check Your Email
                </h2>

                {/* Description */}
                <p className="text-gray-600 text-center mb-6">
                    We've sent a confirmation link to{' '}
                    {email && <span className="font-semibold text-gray-800">{email}</span>}
                </p>

                {/* Instructions */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    <p className="text-sm text-blue-800">
                        <strong>Next steps:</strong>
                    </p>
                    <ol className="text-sm text-blue-700 mt-2 space-y-1 list-decimal list-inside">
                        <li>Check your inbox (and spam folder)</li>
                        <li>Click the confirmation link in the email</li>
                        <li>Return here and sign in</li>
                    </ol>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm border border-red-200">
                        {error}
                    </div>
                )}

                {/* Success Message */}
                {resent && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-green-50 text-green-600 p-3 rounded-lg mb-4 text-sm border border-green-200"
                    >
                        ✓ Confirmation email resent successfully!
                    </motion.div>
                )}

                {/* Resend Button */}
                {email && (
                    <button
                        onClick={handleResendEmail}
                        disabled={resending || resent}
                        className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed mb-4"
                    >
                        {resending ? (
                            <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                            <RefreshCw className="w-4 h-4" />
                        )}
                        {resending ? 'Resending...' : resent ? 'Email Sent!' : 'Resend Confirmation Email'}
                    </button>
                )}

                {/* Back to Login */}
                <Link
                    to="/login"
                    className="flex items-center justify-center gap-2 text-blue-600 hover:text-blue-700 font-medium transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Sign In
                </Link>

                {/* Help Text */}
                <p className="text-xs text-gray-500 text-center mt-6">
                    Didn't receive the email? Check your spam folder or try resending.
                </p>
            </motion.div>
        </div>
    );
}

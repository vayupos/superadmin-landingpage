import { useState } from 'react';
import { CheckCircle2, AlertCircle, Loader2, ArrowRight, Building, MapPin, CreditCard, ChevronRight } from 'lucide-react';
import { API_BASE_URL as BASE_URL } from '../config/api.js';

const OnboardingForm = () => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [email, setEmail] = useState('');
    const [clientData, setClientData] = useState(null);

    // Form fields for step 2
    const [formData, setFormData] = useState({
        hotel_name: '',
        hotel_door_no: '',
        hotel_street: '',
        hotel_area: '',
        hotel_city: '',
        hotel_district: '',
        hotel_state: '',
        hotel_pincode: '',
        gst_number: '',
        pan_number: '',
        hotel_license_number: '',
        payment_details: ''
    });

    const handleVerifyEmail = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await fetch(`${BASE_URL}/api/onboarding/verify-email`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Email verification failed');
            }

            if (data.status === 'already_active') {
                setError('You are already onboarded. Please contact support if you need help.');
                setLoading(false);
                return;
            }

            setClientData(data.client);
            setFormData(prev => ({
                ...prev,
                hotel_name: data.client.hotel_name || '',
                hotel_license_number: data.client.hotel_license_number || '',
                hotel_city: data.client.hotel_city || ''
            }));
            setStep(2);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCompleteOnboarding = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await fetch(`${BASE_URL}/api/onboarding/complete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, email })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Failed to complete onboarding');
            }

            setSuccess(true);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const updateField = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0b1f2a] p-4 text-white">
                <div className="max-w-md w-full bg-white dark:bg-[#0e2a33] rounded-3xl shadow-2xl p-8 text-center border border-slate-200 dark:border-white/10">
                    <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Success!</h1>
                    <p className="text-slate-600 dark:text-slate-300 mb-8">Your onboarding is completed successfully. You can now start using Vayu POS.</p>
                    <button 
                        onClick={() => window.location.href = '/'}
                        className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-lg"
                    >
                        Go to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#0b1f2a] flex flex-col py-12 px-4 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md mb-8">
                <div className="flex justify-center mb-6">
                    <div className="w-16 h-16 bg-teal-500 rounded-2xl flex items-center justify-center text-white text-3xl font-bold shadow-teal-500/30 shadow-xl">
                        V
                    </div>
                </div>
                <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white mb-2">
                    Vayu POS Onboarding
                </h2>
                <p className="text-center text-sm text-slate-600 dark:text-slate-400">
                    {step === 1 ? 'Verify your identity to get started' : 'Complete your hotel details'}
                </p>
            </div>

            <div className="sm:mx-auto sm:w-full sm:max-w-2xl">
                <div className="bg-white dark:bg-[#0e2a33] py-8 px-6 shadow-xl sm:rounded-3xl sm:px-10 border border-slate-200 dark:border-white/10">
                    
                    {/* Progress Bar */}
                    <div className="mb-8">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-semibold text-teal-600 dark:text-teal-400 uppercase tracking-wider">Step {step} of 2</span>
                            <span className="text-xs font-semibold text-slate-500">{step === 1 ? '50%' : '100%'} Complete</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-teal-500 transition-all duration-500 ease-out" 
                                style={{ width: step === 1 ? '50%' : '100%' }}
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 flex items-start gap-3 text-red-700 dark:text-red-400 text-sm">
                            <AlertCircle className="w-5 h-5 shrink-0" />
                            <p>{error}</p>
                        </div>
                    )}

                    {step === 1 ? (
                        <form onSubmit={handleVerifyEmail} className="space-y-6">
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                                    Email Address
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-400 dark:border-white/10 dark:bg-[#0b1f2a] dark:text-white transition-all shadow-sm"
                                    placeholder="Enter the email used for signup"
                                />
                                <p className="mt-2 text-xs text-slate-500">We'll verify if you have a pending onboarding request.</p>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex justify-center items-center gap-2 bg-teal-500 hover:bg-teal-600 disabled:bg-teal-300 text-white font-bold py-3.5 px-4 rounded-xl transition-all shadow-lg hover:shadow-teal-500/20 active:scale-[0.98]"
                            >
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Verify Identity <ArrowRight className="w-4 h-4" /></>}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleCompleteOnboarding} className="space-y-8">
                            <div className="p-5 rounded-2xl bg-teal-50/50 dark:bg-emerald-500/5 border border-teal-100 dark:border-teal-400/10 mb-6 relative overflow-hidden">
                                <div className="relative z-10">
                                    <h3 className="text-base font-bold text-teal-800 dark:text-teal-400 mb-1 flex items-center gap-2">
                                        <CheckCircle2 className="w-5 h-5" /> Welcome, {clientData?.owner_name}!
                                    </h3>
                                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-4">Please provide your hotel and business details to activate your account.</p>
                                    
                                    <div className="inline-flex items-center gap-3 px-3 py-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-400">
                                        <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">Selected Plan:</span>
                                        <span className="text-sm font-bold uppercase">{clientData?.selected_plan || 'Standard'}</span>
                                    </div>
                                </div>
                                <div className="absolute top-0 right-0 p-4 opacity-10">
                                    <Building size={64} />
                                </div>
                            </div>

                            {/* Section 1: Hotel Info */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                                    <Building className="w-4 h-4 text-teal-500" /> Hotel Information
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Hotel Name *</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.hotel_name}
                                            onChange={(e) => updateField('hotel_name', e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 dark:border-white/10 dark:bg-[#0b1f2a] dark:text-white"
                                            placeholder="Enter registered hotel name"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">License Number *</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.hotel_license_number}
                                            onChange={(e) => updateField('hotel_license_number', e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 dark:border-white/10 dark:bg-[#0b1f2a] dark:text-white"
                                            placeholder="Trade License / FSSAI"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">GST Number (Optional)</label>
                                        <input
                                            type="text"
                                            value={formData.gst_number}
                                            onChange={(e) => updateField('gst_number', e.target.value.toUpperCase())}
                                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 dark:border-white/10 dark:bg-[#0b1f2a] dark:text-white"
                                            placeholder="22AAAAA0000A1Z5"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Section 2: Address */}
                            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-white/5">
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                                    <MapPin className="w-4 h-4 text-teal-500" /> Address Details
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <div className="grid grid-cols-3 gap-4">
                                            <div className="col-span-1">
                                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Door No.</label>
                                                <input
                                                    type="text"
                                                    value={formData.hotel_door_no}
                                                    onChange={(e) => updateField('hotel_door_no', e.target.value)}
                                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 dark:border-white/10 dark:bg-[#0b1f2a] dark:text-white"
                                                />
                                            </div>
                                            <div className="col-span-2">
                                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Street</label>
                                                <input
                                                    type="text"
                                                    value={formData.hotel_street}
                                                    onChange={(e) => updateField('hotel_street', e.target.value)}
                                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 dark:border-white/10 dark:bg-[#0b1f2a] dark:text-white"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Area</label>
                                        <input
                                            type="text"
                                            value={formData.hotel_area}
                                            onChange={(e) => updateField('hotel_area', e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 dark:border-white/10 dark:bg-[#0b1f2a] dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">City *</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.hotel_city}
                                            onChange={(e) => updateField('hotel_city', e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 dark:border-white/10 dark:bg-[#0b1f2a] dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">District</label>
                                        <input
                                            type="text"
                                            value={formData.hotel_district}
                                            onChange={(e) => updateField('hotel_district', e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 dark:border-white/10 dark:bg-[#0b1f2a] dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Pincode</label>
                                        <input
                                            type="text"
                                            value={formData.hotel_pincode}
                                            onChange={(e) => {
                                                const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                                                updateField('hotel_pincode', value);
                                            }}
                                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 dark:border-white/10 dark:bg-[#0b1f2a] dark:text-white"
                                            placeholder="6-digit PIN"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Section 3: Payment */}
                            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-white/5">
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                                    <CreditCard className="w-4 h-4 text-teal-500" /> Payment Details
                                </h3>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Payment Remarks / Account Info</label>
                                    <textarea
                                        value={formData.payment_details}
                                        onChange={(e) => updateField('payment_details', e.target.value)}
                                        rows={3}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 dark:border-white/10 dark:bg-[#0b1f2a] dark:text-white"
                                        placeholder="Add any banking info or payment reference"
                                    />
                                </div>
                            </div>

                            <div className="pt-6">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-teal-500 to-cyan-500 hover:brightness-110 text-white font-bold py-4 px-4 rounded-xl transition-all shadow-xl active:scale-[0.98]"
                                >
                                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Complete My Onboarding <ChevronRight className="w-5 h-5" /></>}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>

            <p className="mt-8 text-center text-xs text-slate-500 dark:text-slate-400">
                &copy; {new Date().getFullYear()} Vayu POS. All rights reserved.
            </p>
        </div>
    );
};

export default OnboardingForm;

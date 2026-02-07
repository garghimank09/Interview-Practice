import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import logo from "../assets/logo.png";

export default function CallbackModal({ isOpen, onClose }) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!mounted || !isOpen) return null;

    return createPortal(
        <div className="fixed inset-0 z-[100] p-4 sm:p-6">
            <div
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            <div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] bg-theme-surface border border-indigo-100 p-8 rounded-2xl shadow-xl shadow-indigo-900/10"
            >
                {/* Top Row: Logo & Close Button */}
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <img src={logo} alt="Smart Interview Coach" className="h-8 w-auto object-contain" />
                        <span className="font-bold text-lg text-slate-800">Smart Interview Coach</span>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-indigo-50 text-slate-500 hover:text-slate-700 transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                {/* Centered Header Text */}
                <div className="text-center py-2">
                    <h2 className="text-2xl font-bold text-slate-900">Request a Callback</h2>
                    <p className="text-slate-500 text-sm mt-1">Our team will get in touch with you asap.</p>
                </div>

                {/* Form */}
                <div className="space-y-4 pt-4">
                    {/* Name */}
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                        </div>
                        <input
                            type="text"
                            placeholder="Enter name"
                            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/80 border border-slate-200 focus:bg-white focus:border-brand-primary focus:ring-2 focus:ring-indigo-200 outline-none transition-all placeholder:text-slate-400 text-slate-700"
                        />
                    </div>

                    {/* Whatsapp */}
                    <div className="relative flex">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-green-600 font-bold z-10">
                            <svg className="w-5 h-5 mr-1" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                            <span className="text-slate-500 mr-2">+91</span>
                        </div>
                        <input
                            type="tel"
                            placeholder="Enter whatsapp number"
                            className="w-full pl-24 pr-4 py-3 rounded-xl bg-white/80 border border-slate-200 focus:bg-white focus:border-brand-primary focus:ring-2 focus:ring-indigo-200 outline-none transition-all placeholder:text-slate-400 text-slate-700 font-medium"
                        />
                    </div>

                    {/* Select styling helper */}
                    {[
                        {
                            label: "Select State",
                            icon: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z",
                            options: [
                                "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
                                "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
                                "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
                                "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
                                "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
                                "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
                            ]
                        },
                        {
                            label: "Select Degree",
                            icon: "M12 14l9-5-9-5-9 5 9 5z M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z",
                            options: [
                                "BTech./BE", "MTech./ME", "BCA", "MCA", "BSc.", "MSc", "BA", "BCom", "BBA", "Diploma", "Others"
                            ]
                        },
                        {
                            label: "Select Graduation Year",
                            icon: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10",
                            options: [
                                "Before 2020", "2020", "2021", "2022", "2023", "2024", "2025", "2026", "2027"
                            ]
                        },
                        {
                            label: "Job Status",
                            icon: "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
                            options: [
                                "Working Professional", "Student", "Graduate, Not Currently Employed"
                            ]
                        }
                    ].map((item, i) => (
                        <div key={i} className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} /></svg>
                            </div>
                            <select
                                className="w-full pl-10 pr-10 py-3 rounded-xl bg-white/80 border border-slate-200 focus:bg-white focus:border-brand-primary focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-slate-700 appearance-none cursor-pointer"
                                defaultValue=""
                            >
                                <option value="" disabled className="text-slate-400">{item.label}</option>
                                {item.options ? (
                                    item.options.map((opt, idx) => (
                                        <option key={idx} value={opt}>{opt}</option>
                                    ))
                                ) : (
                                    <>
                                        <option value="1">Option 1</option>
                                        <option value="2">Option 2</option>
                                    </>
                                )}
                            </select>
                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                            </div>
                        </div>
                    ))}

                    <button className="w-full bg-brand-primary text-white font-bold text-lg py-3.5 rounded-xl shadow-lg shadow-indigo-200/50 hover:bg-indigo-600 hover:shadow-indigo-300/50 transform active:scale-[0.98] transition-all mt-4">
                        Request Callback
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}

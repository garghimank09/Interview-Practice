import { Link } from "react-router-dom";

const JOBS = [
    { company: "Tech Product Co", role: "Full Stack Developer", salary: "8–12 LPA", location: "Remote", quote: "Got placed here after 3 mock interviews! The system design rounds were spot on." },
    { company: "Startup XYZ", role: "SDE 1", salary: "7 LPA", location: "Bangalore", quote: "The behavioral questions prepared me perfectly for the HR round." },
    { company: "Global IT Services", role: "Backend Developer", salary: "10 LPA", location: "Hyderabad", quote: "I was nervous about DSA, but the practice sessions built my confidence." },
    { company: "FinTech Corp", role: "Data Engineer", salary: "12–15 LPA", location: "Mumbai", quote: "Switched from a service company to product based. Best decision ever." },
    { company: "E-Com Giant", role: "Frontend Engineer", salary: "14 LPA", location: "Gurgaon", quote: "The frontend machine coding rounds on this platform are very realistic." },
    { company: "HealthTech AI", role: "ML Engineer", salary: "18 LPA", location: "Remote", quote: "Great for practicing ML algorithms and system design discussions." },
    { company: "EdTech Unicorn", role: "Product Manager", salary: "20 LPA", location: "Bangalore", quote: "Product mock interviews helped me structure my thoughts clearly." },
    { company: "CyberSec Ltd", role: "DevOps Engineer", salary: "11 LPA", location: "Pune", quote: "Detailed feedback on my answers helped me improve significantly." },
];

export default function JobMarquee() {
    return (
        <div className="relative w-full overflow-hidden group/marquee">
            {/* Gradient masks for smooth fade edges */}
            <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-theme-page to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-theme-page to-transparent z-10 pointer-events-none" />

            <div className="flex gap-6 animate-marquee w-max">
                {[...JOBS, ...JOBS].map((job, i) => (
                    <div
                        key={i}
                        className="group relative w-80 shrink-0 rounded-2xl border border-indigo-100 bg-theme-surface p-6 shadow-[0_2px_8px_rgba(79,70,229,0.06)] hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                    >
                        {/* Top Accent Line */}
                        <div className={`absolute top-0 left-0 right-0 h-1.5 rounded-t-2xl ${['bg-brand-primary', 'bg-purple-500', 'bg-emerald-500', 'bg-orange-500'][i % 4]
                            }`} />

                        {/* Default Content */}
                        <div className="transition-opacity duration-300 group-hover:opacity-0 relative pt-2">
                            <div className="flex items-start justify-between mb-5">
                                {/* Company Initial Logo */}
                                <div className={`h-12 w-12 rounded-xl flex items-center justify-center text-xl font-bold text-white shadow-sm ${['bg-brand-primary', 'bg-purple-500', 'bg-emerald-500', 'bg-orange-500'][i % 4]
                                    }`}>
                                    {job.company.charAt(0)}
                                </div>
                                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                                    {job.location}
                                </span>
                            </div>

                            <h3 className="font-bold text-slate-800 text-lg mb-1 leading-tight">{job.role}</h3>
                            <p className="font-medium text-slate-500 text-sm mb-4">{job.company}</p>

                            <div className="flex items-center gap-3">
                                <span className={`px-3 py-1 text-sm font-semibold rounded-lg bg-opacity-10 text-slate-700 bg-slate-900 border border-slate-200`}>
                                    💰 {job.salary}
                                </span>
                                <span className="text-xs text-slate-400 font-medium">Full Time</span>
                            </div>
                        </div>

                        {/* Hover Content (Quote Overlay) - Glassmorphic */}
                        <div className="absolute inset-0 p-6 flex flex-col justify-center text-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-slate-900/95 backdrop-blur-sm rounded-2xl z-20">
                            <div className="text-indigo-300 text-4xl leading-none font-serif mb-2 opacity-50">❝</div>
                            <p className="text-slate-200 text-sm italic font-medium leading-relaxed px-2">"{job.quote}"</p>
                            <div className="text-indigo-300 text-4xl leading-none font-serif mt-2 opacity-50">❞</div>

                            <div className="mt-4 flex items-center justify-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-widest">
                                <span>Verified Review</span>
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" /></svg>
                            </div>
                            <Link to="/jobs" className="absolute inset-0 z-30" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

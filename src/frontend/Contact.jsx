import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Mail, Phone, MapPin, Clock, 
  Globe, Camera, MessageCircle, Send, CheckCircle2, AlertCircle
} from 'lucide-react';

const ContactInfoCard = ({ icon, title, details }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="bg-zinc-900/50 border border-white/5 rounded-3xl p-6 flex items-start gap-4"
  >
    <div className="p-3 bg-white/5 border border-white/10 rounded-xl text-purple-400">
      {icon}
    </div>
    <div>
      <h4 className="text-xs font-black uppercase tracking-[0.2em] text-white/40 mb-1">{title}</h4>
      <div className="font-bold text-white whitespace-pre-line">{details}</div>
    </div>
  </motion.div>
);

const FaqItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="border-b border-white/5 last:border-0 py-4">
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="w-full text-left flex justify-between items-center focus:outline-none"
      >
        <h4 className="text-lg font-bold text-white hover:text-cyan-400 transition-colors pr-4">{question}</h4>
        <div className={`text-white/40 transform transition-transform ${isOpen ? 'rotate-180' : ''}`}>▼</div>
      </button>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-4 text-white/60 text-sm leading-relaxed"
        >
          {answer}
        </motion.div>
      )}
    </div>
  );
};

export default function Contact({ setCurrentView }) {
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', subject: '', message: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const validateForm = () => {
    let newErrors = {};
    if (!formData.name) newErrors.name = "Name is required";
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }
    if (!formData.phone) {
      newErrors.phone = "Phone is required";
    } else if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = "Must be a 10-digit number";
    }
    if (!formData.message) newErrors.message = "Message is required";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      setIsSubmitting(true);
      // Simulate API call
      setTimeout(() => {
        setIsSubmitting(false);
        setIsSuccess(true);
        setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
        setTimeout(() => setIsSuccess(false), 5000);
      }, 1500);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
  };

  return (
    <div className="min-h-screen bg-[#010101] text-white font-sans selection:bg-purple-500/40 pb-20">
      {/* Background Effects */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.1),transparent_70%)]" />
        <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.1),transparent_70%)]" />
      </div>

      {/* Nav Header */}
      <nav className="sticky top-0 z-50 bg-black/60 backdrop-blur-2xl border-b border-white/5 px-10 h-24 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => setCurrentView('home')}
            className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div>
            <div className="text-cyan-500 text-[10px] font-black uppercase tracking-[0.4em]">Get In Touch</div>
            <h1 className="text-2xl font-black italic uppercase tracking-tighter">Contact Support</h1>
          </div>
        </div>
        <div className="flex gap-4">
          <button onClick={() => setCurrentView('dashboard')} className="px-6 py-2.5 bg-white/5 border border-white/10 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all">Dashboard</button>
        </div>
      </nav>

      <main className="relative z-10 container mx-auto px-10 pt-20 max-w-7xl">
        <div className="text-center mb-20">
          <h2 className="text-6xl md:text-8xl font-black tracking-tighter mb-6 uppercase italic leading-none">
            Let's <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">Connect.</span>
          </h2>
          <p className="text-white/40 font-medium text-lg leading-relaxed max-w-2xl mx-auto">
            Have questions about the VibeMatch process? Need technical support? Or just want to talk about your future path? We're here.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-16 items-start">
          {/* Left Column - Contact Info & FAQ */}
          <div className="space-y-12">
            <div className="grid sm:grid-cols-2 gap-4">
              <ContactInfoCard icon={<Mail className="w-6 h-6" />} title="Email Us" details="hello@vibematch.in&#10;support@vibematch.in" />
              <ContactInfoCard icon={<Phone className="w-6 h-6" />} title="Call Us" details="+91 800-VIBE-CHK&#10;Mon-Fri, 9am - 6pm" />
              <ContactInfoCard icon={<MapPin className="w-6 h-6" />} title="Headquarters" details="Vibe Space, HSR Layout&#10;Bengaluru, KA 560102" />
              <ContactInfoCard icon={<Clock className="w-6 h-6" />} title="Support Hours" details="24/7 AI Support&#10;Human: Mon-Sat, 10am-7pm" />
            </div>

            <div className="bg-zinc-900/30 border border-white/5 rounded-[40px] p-8 md:p-10">
              <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-8">Frequently Asked Questions</h3>
              <div className="space-y-2">
                <FaqItem question="How accurate is the Vibe Scan?" answer="Our AI models are trained on millions of conversational data points, cross-referenced with successful professionals across thousands of niches. Accuracy improves with the depth of the conversation." />
                <FaqItem question="Is my voice data saved?" answer="No. We only extract the vibe metrics (confidence, analytical tone, creativity, etc.) in real-time. Raw audio is discarded immediately after the session unless explicitly agreed otherwise." />
                <FaqItem question="Can I do the test multiple times?" answer="Yes! As you grow and experience new things, your vibe changes. We recommend taking the scan every 6 months to track your trajectory." />
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <a href="#" className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-purple-500 hover:border-purple-500 hover:-translate-y-1 transition-all">
                <Globe className="w-6 h-6" />
              </a>
              <a href="#" className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-pink-500 hover:border-pink-500 hover:-translate-y-1 transition-all">
                <Camera className="w-6 h-6" />
              </a>
              <a href="#" className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-cyan-500 hover:border-cyan-500 hover:-translate-y-1 transition-all">
                <MessageCircle className="w-6 h-6" />
              </a>
            </div>
          </div>

          {/* Right Column - Form */}
          <div className="bg-zinc-900/50 border border-white/5 rounded-[40px] p-10 md:p-14 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-[100px]" />
            
            <div className="relative z-10">
              <h3 className="text-3xl font-black italic uppercase tracking-tighter mb-2">Send a Message</h3>
              <p className="text-white/40 mb-10 text-sm">We typically respond within 2-4 hours.</p>

              {isSuccess ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }} 
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-green-500/10 border border-green-500/20 rounded-3xl p-10 text-center flex flex-col items-center"
                >
                  <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle2 className="w-10 h-10 text-green-400" />
                  </div>
                  <h4 className="text-2xl font-black uppercase italic mb-2">Message Sent!</h4>
                  <p className="text-white/60">Our team has received your vibe check request and will be in touch shortly.</p>
                  <button onClick={() => setIsSuccess(false)} className="mt-8 px-8 py-3 bg-white/10 hover:bg-white/20 rounded-full font-bold text-sm transition-colors">Send Another</button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <input 
                        type="text" name="name" placeholder="Full Name" 
                        value={formData.name} onChange={handleChange}
                        className={`w-full px-6 py-5 bg-black/50 border ${errors.name ? 'border-red-500/50' : 'border-white/10'} rounded-2xl outline-none focus:border-cyan-500/50 transition-all text-white placeholder:text-white/20 font-bold uppercase tracking-widest text-xs`} 
                      />
                      {errors.name && <div className="text-red-400 text-xs mt-2 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.name}</div>}
                    </div>
                    <div>
                      <input 
                        type="text" name="phone" placeholder="Phone Number" 
                        value={formData.phone} onChange={handleChange}
                        className={`w-full px-6 py-5 bg-black/50 border ${errors.phone ? 'border-red-500/50' : 'border-white/10'} rounded-2xl outline-none focus:border-cyan-500/50 transition-all text-white placeholder:text-white/20 font-bold uppercase tracking-widest text-xs`} 
                      />
                      {errors.phone && <div className="text-red-400 text-xs mt-2 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.phone}</div>}
                    </div>
                  </div>
                  
                  <div>
                    <input 
                      type="email" name="email" placeholder="Email Address" 
                      value={formData.email} onChange={handleChange}
                      className={`w-full px-6 py-5 bg-black/50 border ${errors.email ? 'border-red-500/50' : 'border-white/10'} rounded-2xl outline-none focus:border-cyan-500/50 transition-all text-white placeholder:text-white/20 font-bold uppercase tracking-widest text-xs`} 
                    />
                    {errors.email && <div className="text-red-400 text-xs mt-2 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.email}</div>}
                  </div>

                  <div>
                    <input 
                      type="text" name="subject" placeholder="Subject (Optional)" 
                      value={formData.subject} onChange={handleChange}
                      className="w-full px-6 py-5 bg-black/50 border border-white/10 rounded-2xl outline-none focus:border-cyan-500/50 transition-all text-white placeholder:text-white/20 font-bold uppercase tracking-widest text-xs" 
                    />
                  </div>

                  <div>
                    <textarea 
                      name="message" placeholder="Your Message" rows="5"
                      value={formData.message} onChange={handleChange}
                      className={`w-full px-6 py-5 bg-black/50 border ${errors.message ? 'border-red-500/50' : 'border-white/10'} rounded-2xl outline-none focus:border-cyan-500/50 transition-all text-white placeholder:text-white/20 font-bold uppercase tracking-widest text-xs resize-none`} 
                    ></textarea>
                    {errors.message && <div className="text-red-400 text-xs mt-2 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.message}</div>}
                  </div>

                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="w-full py-6 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-2xl font-black uppercase tracking-[0.2em] text-sm hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_40px_rgba(34,211,238,0.3)] disabled:opacity-70 disabled:hover:scale-100 flex items-center justify-center gap-3"
                  >
                    {isSubmitting ? (
                      <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>Send Transmission <Send className="w-4 h-4" /></>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
        
        {/* Call to action at bottom */}
        <div className="mt-32 text-center pb-10">
           <button onClick={() => setCurrentView('home')} className="px-12 py-5 bg-white text-black font-black rounded-full hover:scale-105 transition-all shadow-2xl uppercase tracking-tighter italic text-xs">Start Your Vibe Check</button>
        </div>
      </main>
    </div>
  );
}

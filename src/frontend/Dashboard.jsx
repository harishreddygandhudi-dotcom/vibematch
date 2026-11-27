import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, PhoneCall, Clock, CheckCircle, Search, Filter, 
  ChevronLeft, ChevronRight, MoreVertical, Phone, Eye, Check,
  ArrowLeft, ArrowUpDown
} from 'lucide-react';

// Mock Data
const MOCK_STUDENTS = Array.from({ length: 45 }).map((_, i) => ({
  id: i + 1,
  name: `Student ${i + 1}`,
  phone: `+91 98765${Math.floor(10000 + Math.random() * 90000)}`,
  vibe: ['Creative', 'Analytical', 'Social'][Math.floor(Math.random() * 3)],
  colleges: `${Math.floor(Math.random() * 5) + 1} Matches`,
  status: ['Pending', 'In Progress', 'Completed'][Math.floor(Math.random() * 3)],
  date: new Date(Date.now() - Math.random() * 10000000000).toISOString()
}));

const StatCard = ({ title, value, icon, color }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="bg-zinc-900/50 border border-white/5 rounded-[30px] p-8 relative overflow-hidden group"
  >
    <div className={`absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500 bg-gradient-to-br ${color}`} />
    <div className="flex justify-between items-start mb-6">
      <div className={`p-4 rounded-2xl bg-black border border-white/5 text-${color.split('-')[1]}-400`}>
        {icon}
      </div>
    </div>
    <h3 className="text-white/40 text-xs font-black uppercase tracking-[0.2em] mb-2">{title}</h3>
    <div className="text-5xl font-black tracking-tighter text-white">{value}</div>
  </motion.div>
);

export default function Dashboard({ setCurrentView }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Derived state
  const stats = {
    total: MOCK_STUDENTS.length,
    pending: MOCK_STUDENTS.filter(s => s.status === 'Pending').length,
    inProgress: MOCK_STUDENTS.filter(s => s.status === 'In Progress').length,
    completed: MOCK_STUDENTS.filter(s => s.status === 'Completed').length,
  };

  // Filter & Sort
  const filteredData = useMemo(() => {
    let data = [...MOCK_STUDENTS];
    
    if (statusFilter !== 'All') {
      data = data.filter(s => s.status === statusFilter);
    }
    
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      data = data.filter(s => 
        s.name.toLowerCase().includes(lower) || 
        s.phone.includes(lower)
      );
    }

    data.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
      if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return data;
  }, [searchTerm, statusFilter, sortConfig]);

  // Pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Pending': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
      case 'In Progress': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      case 'Completed': return 'text-green-400 bg-green-400/10 border-green-400/20';
      default: return 'text-white bg-white/10 border-white/20';
    }
  };

  return (
    <div className="min-h-screen bg-[#010101] text-white font-sans selection:bg-purple-500/40 pb-20">
      {/* Background Effects */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[150px]" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-cyan-600/10 rounded-full blur-[150px]" />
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
            <div className="text-purple-500 text-[10px] font-black uppercase tracking-[0.4em]">Command Center</div>
            <h1 className="text-2xl font-black italic uppercase tracking-tighter">Student Leads</h1>
          </div>
        </div>
        <div className="flex gap-4">
            <button onClick={() => setCurrentView('contact')} className="px-6 py-2.5 bg-white/5 border border-white/10 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all">Contact Us</button>
        </div>
      </nav>

      <main className="relative z-10 container mx-auto px-10 pt-12">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <StatCard title="Total Students" value={stats.total} icon={<Users className="w-6 h-6" />} color="from-purple-500 to-transparent" />
          <StatCard title="Pending Calls" value={stats.pending} icon={<PhoneCall className="w-6 h-6" />} color="from-yellow-500 to-transparent" />
          <StatCard title="In Progress" value={stats.inProgress} icon={<Clock className="w-6 h-6" />} color="from-blue-500 to-transparent" />
          <StatCard title="Completed" value={stats.completed} icon={<CheckCircle className="w-6 h-6" />} color="from-green-500 to-transparent" />
        </div>

        {/* Filters & Search */}
        <div className="bg-zinc-900/50 border border-white/5 rounded-[30px] p-6 mb-8 flex flex-col md:flex-row gap-6 justify-between items-center">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
            <input 
              type="text" 
              placeholder="Search name or phone..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-black border border-white/10 rounded-2xl py-4 pl-14 pr-6 text-sm font-bold placeholder:text-white/20 outline-none focus:border-purple-500/50 transition-colors"
            />
          </div>
          <div className="flex gap-4 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
            {['All', 'Pending', 'In Progress', 'Completed'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] whitespace-nowrap transition-all border ${
                  statusFilter === status 
                    ? 'bg-purple-500 text-white border-purple-500' 
                    : 'bg-black text-white/40 border-white/10 hover:border-white/30 hover:text-white'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-zinc-900/50 border border-white/5 rounded-[30px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-black/40 border-b border-white/5">
                  {[
                    { key: 'name', label: 'Student Name' },
                    { key: 'phone', label: 'Phone' },
                    { key: 'vibe', label: 'Vibe Profile' },
                    { key: 'colleges', label: 'Matched Colleges' },
                    { key: 'status', label: 'Status' }
                  ].map(({key, label}) => (
                    <th 
                      key={key} 
                      onClick={() => handleSort(key)}
                      className="py-6 px-8 text-[10px] font-black uppercase tracking-[0.2em] text-white/40 cursor-pointer hover:text-white transition-colors group"
                    >
                      <div className="flex items-center gap-2">
                        {label}
                        <ArrowUpDown className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </th>
                  ))}
                  <th className="py-6 px-8 text-[10px] font-black uppercase tracking-[0.2em] text-white/40 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {paginatedData.map((student, i) => (
                    <motion.tr 
                      key={student.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="py-6 px-8 font-bold">{student.name}</td>
                      <td className="py-6 px-8 text-white/60 font-mono text-sm">
                        {student.phone.replace(/(\+91\s?\d{5})\d{5}/, '$1XXXXX')}
                      </td>
                      <td className="py-6 px-8">
                        <span className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs font-bold text-cyan-400">
                          {student.vibe}
                        </span>
                      </td>
                      <td className="py-6 px-8 font-medium text-white/80">{student.colleges}</td>
                      <td className="py-6 px-8">
                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusColor(student.status)}`}>
                          {student.status}
                        </span>
                      </td>
                      <td className="py-6 px-8">
                        <div className="flex items-center justify-end gap-3">
                          <button className="w-10 h-10 rounded-full bg-black border border-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-all text-white/60" title="Call Now">
                            <Phone className="w-4 h-4" />
                          </button>
                          <button className="w-10 h-10 rounded-full bg-black border border-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-all text-white/60" title="View Details">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button className="w-10 h-10 rounded-full bg-black border border-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-all text-white/60" title="Mark Complete">
                            <Check className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          <div className="p-6 border-t border-white/5 flex items-center justify-between bg-black/20">
            <div className="text-sm font-bold text-white/40">
              Showing <span className="text-white">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="text-white">{Math.min(currentPage * itemsPerPage, filteredData.length)}</span> of <span className="text-white">{filteredData.length}</span> entries
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="w-10 h-10 rounded-full bg-black border border-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-all disabled:opacity-50 disabled:hover:bg-black disabled:hover:text-white"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="w-10 h-10 rounded-full bg-black border border-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-all disabled:opacity-50 disabled:hover:bg-black disabled:hover:text-white"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

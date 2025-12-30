import React, { useMemo, useState, useEffect } from 'react';
import { orgData } from '../data/orgData';
import { calculateStats } from '../utils/stats';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { Users, Building, Layers, MapPin, Search } from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-2xl shadow-xl flex items-center space-x-4">
        <div className={`p-4 rounded-full ${color} bg-opacity-20`}>
            <Icon size={24} className="text-white" />
        </div>
        <div>
            <p className="text-gray-400 text-sm font-medium">{title}</p>
            <h3 className="text-3xl font-bold text-white">{value}</h3>
        </div>
    </div>
);

const ChartCard = ({ title, children }) => (
    <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-2xl shadow-xl">
        <h3 className="text-xl font-semibold text-white mb-6">{title}</h3>
        <div className="h-80 w-full">
            {children}
        </div>
    </div>
);

const groupByStatus = (employees) => {
    const groups = { 'Office': [], 'Field': [], 'Standby': [] };
    employees.forEach(emp => {
        const status = emp.workerStatus || 'Office';
        if (!groups[status]) groups[status] = [];
        groups[status].push(emp);
    });
    return groups;
};

const STATUS_LABELS = {
    'Office': '내근직 (Office)',
    'Field': '현장직 (Field)',
    'Standby': '대기직 (Standby)'
};

const Dashboard = () => {
    const stats = useMemo(() => calculateStats(orgData), []);
    const [activeTab, setActiveTab] = useState('dept');
    const [searchTerm, setSearchTerm] = useState('');

    // Hierarchical Selection
    const [selectedDivision, setSelectedDivision] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('');
    const [selectedTeam, setSelectedTeam] = useState('');

    // Initialize with the first available hierarchy
    useEffect(() => {
        if (stats.divisions.length > 0 && !selectedDivision) {
            const firstDiv = stats.divisions[0];
            setSelectedDivision(firstDiv);

            const relatedDepts = stats.employees
                .filter(e => e.division === firstDiv)
                .map(e => e.department)
                .filter((v, i, a) => a.indexOf(v) === i);

            if (relatedDepts.length > 0) {
                setSelectedDepartment(relatedDepts[0]);

                const relatedTeams = stats.employees
                    .filter(e => e.division === firstDiv && e.department === relatedDepts[0])
                    .map(e => e.team)
                    .filter((v, i, a) => a.indexOf(v) === i);

                if (relatedTeams.length > 0) setSelectedTeam(relatedTeams[0]);
            }
        }
    }, [stats]);

    const tabs = [
        { id: 'overview', label: '종합' },
        { id: 'dept', label: '부서별 상세' },
        { id: 'demo', label: '인구 통계' },
        { id: 'entity', label: '법인/지역' },
        { id: 'list', label: '직원 명부' },
    ];

    /* Hierarchy Filtering Logic */
    const availableDepartments = useMemo(() => {
        return stats.employees
            .filter(e => e.division === selectedDivision)
            .map(e => e.department)
            .filter((v, i, a) => a.indexOf(v) === i);
    }, [selectedDivision, stats.employees]);

    const availableTeams = useMemo(() => {
        return stats.employees
            .filter(e => e.division === selectedDivision && e.department === selectedDepartment)
            .map(e => e.team)
            .filter((v, i, a) => a.indexOf(v) === i);
    }, [selectedDivision, selectedDepartment, stats.employees]);

    const displayedEmployees = activeTab === 'dept'
        ? stats.employees.filter(e => e.team === selectedTeam)
        : stats.employees.filter(emp =>
            emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.team.toLowerCase().includes(searchTerm.toLowerCase())
        );

    const groupedDeptEmployees = groupByStatus(displayedEmployees);

    return (
        // Full width layout without mx-auto constraint, optimized padding
        <div className="w-full px-6 animate-fadeIn pb-32">
            <div className="flex flex-col md:flex-row justify-between items-center mb-8">
                <h2 className="text-4xl font-bold text-white mb-4 md:mb-0">인사 대시보드</h2>
                <div className="flex space-x-2 bg-white/5 p-1.5 rounded-xl overflow-x-auto max-w-full">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${activeTab === tab.id ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content Area */}
            {activeTab === 'overview' && (
                <div className="space-y-8 animate-slideUp">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard title="총 임직원 수" value={stats.totalEmployees} icon={Users} color="bg-blue-500" />
                        <StatCard title="부서 수" value={stats.totalDepartments} icon={Building} color="bg-green-500" />
                        <StatCard title="최대 계층" value={stats.maxDepth} icon={Layers} color="bg-purple-500" />
                        <StatCard title="근무 지역" value={stats.locationDistribution.length + "개 도시"} icon={MapPin} color="bg-red-500" />
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <ChartCard title="부서별 인원 분포">
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie data={stats.deptDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={100} fill="#8884d8" paddingAngle={5} dataKey="value">
                                        {stats.deptDistribution.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                                    </Pie>
                                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', borderRadius: '8px', color: '#fff' }} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </ChartCard>
                        <ChartCard title="직급별 분포">
                            <ResponsiveContainer>
                                <BarChart data={stats.hierarchyDepth}>
                                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                    <XAxis dataKey="name" stroke="#9ca3af" />
                                    <YAxis stroke="#9ca3af" />
                                    <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', borderRadius: '8px', color: '#fff' }} />
                                    <Bar dataKey="count" fill="#82ca9d" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    </div>
                </div>
            )}

            {activeTab === 'dept' && (
                <div className="animate-slideUp">
                    {/* Cascading Navigation */}
                    <div className="mb-8 space-y-4">
                        {/* Level 1: Division */}
                        <div className="flex items-center space-x-2 overflow-x-auto pb-2 border-b border-white/10">
                            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest mr-2 shrink-0">부문</span>
                            {stats.divisions.map(div => (
                                <button
                                    key={div}
                                    onClick={() => { setSelectedDivision(div); setSelectedDepartment(''); setSelectedTeam(''); }}
                                    className={`px-4 py-2 rounded-lg text-sm transition-all whitespace-nowrap ${selectedDivision === div
                                            ? 'bg-blue-600 text-white shadow-lg'
                                            : 'bg-white/5 text-gray-400 hover:bg-white/10'
                                        }`}
                                >
                                    {div}
                                </button>
                            ))}
                        </div>

                        {/* Level 2: Department */}
                        {selectedDivision && (
                            <div className="flex items-center space-x-2 overflow-x-auto pb-2 border-b border-white/10">
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest mr-2 shrink-0">본부</span>
                                {availableDepartments.map(dept => (
                                    <button
                                        key={dept}
                                        onClick={() => { setSelectedDepartment(dept); setSelectedTeam(''); }}
                                        className={`px-4 py-2 rounded-lg text-sm transition-all whitespace-nowrap ${selectedDepartment === dept
                                                ? 'bg-purple-600 text-white shadow-lg'
                                                : 'bg-white/5 text-gray-400 hover:bg-white/10'
                                            }`}
                                    >
                                        {dept}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Level 3: Team */}
                        {selectedDepartment && (
                            <div className="flex items-center space-x-2 overflow-x-auto pb-2">
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest mr-2 shrink-0">팀</span>
                                {availableTeams.map(team => (
                                    <button
                                        key={team}
                                        onClick={() => setSelectedTeam(team)}
                                        className={`px-4 py-2 rounded-lg text-sm transition-all whitespace-nowrap ${selectedTeam === team
                                                ? 'bg-green-600 text-white shadow-lg'
                                                : 'bg-white/5 text-gray-400 hover:bg-white/10'
                                            }`}
                                    >
                                        {team}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="space-y-8">
                        {['Field', 'Standby', 'Office'].map(status => {
                            const employees = groupedDeptEmployees[status];
                            if (!employees || employees.length === 0) return null;

                            return (
                                <div key={status} className="bg-white/5 border border-white/10 rounded-2xl p-6">
                                    <h3 className="text-lg font-bold text-white mb-4 flex items-center">
                                        <div className={`w-2 h-2 rounded-full mr-2 ${status === 'Field' ? 'bg-red-500' : status === 'Standby' ? 'bg-yellow-500' : 'bg-green-500'}`}></div>
                                        {STATUS_LABELS[status].split(' (')[0].replace('직', '')}
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                                        {employees.map(emp => (
                                            <div key={emp.id} className="bg-white/5 border border-white/10 p-4 rounded-xl flex items-center space-x-4 hover:bg-white/10 transition-colors">
                                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-700 to-gray-600 flex items-center justify-center text-lg font-bold">
                                                    {emp.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <h4 className="text-white font-bold">{emp.name}</h4>
                                                    <p className="text-blue-400 text-sm">{emp.role}</p>

                                                    {/* Location with Tooltip */}
                                                    <div className="group relative mt-1 inline-block">
                                                        <p className="text-gray-500 text-xs flex items-center gap-1 cursor-help hover:text-white transition-colors">
                                                            <MapPin size={10} /> {emp.location}
                                                        </p>
                                                        <div className="absolute left-0 bottom-full mb-1 hidden group-hover:block z-50 w-max max-w-xs">
                                                            <div className="bg-gray-800 text-white text-xs rounded-lg py-1 px-2 border border-white/20 shadow-xl">
                                                                {emp.detailedLocation}
                                                            </div>
                                                        </div>
                                                    </div>

                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )
                        })}

                        {/* Empty State */}
                        {Object.values(groupedDeptEmployees).every(g => g.length === 0) && (
                            <div className="text-center py-20 bg-white/5 rounded-2xl border border-dashed border-white/10">
                                <p className="text-gray-400">좌측 상단에서 부서와 팀을 선택해주세요.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'demo' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-slideUp">
                    <ChartCard title="성별 구성 (Gender Ratio)">
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie data={stats.genderDistribution} cx="50%" cy="50%" outerRadius={100} fill="#8884d8" dataKey="value" label>
                                    {stats.genderDistribution.map((entry, index) => <Cell key={`cell-${index}`} fill={index === 0 ? '#3b82f6' : '#ec4899'} />)}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', borderRadius: '8px', color: '#fff' }} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </ChartCard>
                    <ChartCard title="근속 연수 (Tenure)">
                        <ResponsiveContainer>
                            <BarChart data={stats.tenureDistribution}>
                                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                <XAxis dataKey="name" stroke="#9ca3af" />
                                <YAxis stroke="#9ca3af" />
                                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', borderRadius: '8px', color: '#fff' }} />
                                <Bar dataKey="count" fill="#ffc658" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartCard>
                </div>
            )}

            {activeTab === 'entity' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-slideUp">
                    <ChartCard title="법인별 인원 현황">
                        <ResponsiveContainer>
                            <BarChart data={stats.entityDistribution} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                <XAxis type="number" stroke="#9ca3af" />
                                <YAxis dataKey="name" type="category" stroke="#9ca3af" width={80} />
                                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', borderRadius: '8px', color: '#fff' }} />
                                <Bar dataKey="value" fill="#8884d8" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartCard>

                    <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-2xl shadow-xl flex flex-col justify-center items-center text-center">
                        <MapPin size={48} className="text-green-400 mb-4" />
                        <h3 className="text-xl font-semibold text-white mb-2">총 근무 지역</h3>
                        <p className="text-gray-400 mb-6">총 {stats.locationDistribution.length}개 도시에서 근무 중입니다.</p>
                        <div className="flex flex-wrap justify-center gap-2">
                            {stats.locationDistribution.map(loc => (
                                <span key={loc.name} className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-sm text-gray-300">
                                    {loc.name} ({loc.value})
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'list' && (
                <div className="animate-slideUp">
                    <div className="mb-6 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="이름, 직책, 부서 검색..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-blue-500 transition-colors"
                        />
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="text-gray-400 border-b border-white/10 text-sm uppercase tracking-wider">
                                    <th className="p-4">이름</th>
                                    <th className="p-4">직책</th>
                                    <th className="p-4">상태</th>
                                    <th className="p-4">부서</th>
                                    <th className="p-4">근무지 (City)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredEmployees.map(emp => (
                                    <tr key={emp.id} className="text-gray-300 hover:bg-white/5 transition-colors">
                                        <td className="p-4 font-medium text-white">{emp.name}</td>
                                        <td className="p-4">{emp.role}</td>
                                        <td className="p-4">
                                            <span className={`text-xs px-2 py-1 rounded-full border ${emp.workerStatus === 'Field' ? 'border-red-500/50 text-red-400 bg-red-500/10' :
                                                    emp.workerStatus === 'Standby' ? 'border-yellow-500/50 text-yellow-400 bg-yellow-500/10' :
                                                        'border-green-500/50 text-green-400 bg-green-500/10'
                                                }`}>
                                                {STATUS_LABELS[emp.workerStatus].split(' (')[0].replace('직', '')}
                                            </span>
                                        </td>
                                        <td className="p-4"><span className="bg-blue-500/10 text-blue-300 px-2 py-1 rounded-md text-xs">{emp.team}</span></td>
                                        <td className="p-4 flex items-center gap-1 group relative w-max">
                                            <MapPin size={14} className="text-gray-500" /> {emp.location}
                                            <div className="absolute left-0 bottom-full mb-1 hidden group-hover:block z-50 w-max max-w-xs">
                                                <div className="bg-gray-800 text-white text-xs rounded-lg py-1 px-2 border border-white/20 shadow-xl">
                                                    {emp.detailedLocation}
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;

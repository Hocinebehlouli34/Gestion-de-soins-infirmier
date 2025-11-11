
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { CareAct, Invoice } from '../types';
import GlassCard from '../components/GlassCard';
import { DocumentTextIcon, CurrencyDollarIcon, UserGroupIcon, CalendarIcon } from '@heroicons/react/24/outline';

interface DashboardPageProps {
    careActs: CareAct[];
    invoices: Invoice[];
    currency: string;
}

const StatCard = ({ title, value, icon, color }: {title: string, value: string, icon: React.ReactNode, color: string}) => (
    <GlassCard className={`border-l-4 ${color}`}>
        <div className="flex items-center">
            <div className="p-3 rounded-full bg-gray-700 mr-4">
                {icon}
            </div>
            <div>
                <p className="text-sm text-gray-400">{title}</p>
                <p className="text-2xl font-bold">{value}</p>
            </div>
        </div>
    </GlassCard>
);

const DashboardPage: React.FC<DashboardPageProps> = ({ careActs, invoices, currency }) => {
    
    const totalRevenue = invoices.reduce((sum, invoice) => sum + invoice.total, 0);
    const monthlyData = invoices.reduce((acc, invoice) => {
        const month = new Date(invoice.invoiceDate).toLocaleString('default', { month: 'short' });
        if (!acc[month]) {
            acc[month] = 0;
        }
        acc[month] += invoice.total;
        return acc;
    }, {} as {[key: string]: number});
    
    const chartData = Object.keys(monthlyData).map(month => ({ name: month, Revenu: monthlyData[month] }));

    const actsPerDay = careActs.reduce((acc, act) => {
        const day = new Date(act.date).toLocaleDateString('fr-FR', { weekday: 'short' });
        if(!acc[day]) acc[day] = 0;
        acc[day] += 1;
        return acc;
    }, {} as {[key: string]: number});

    const barChartData = Object.keys(actsPerDay).map(day => ({ name: day, Actes: actsPerDay[day] }));


    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-cyan-300 drop-shadow-lg">Tableau de Bord</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Revenu Total" value={`${totalRevenue.toFixed(2)} ${currency}`} icon={<CurrencyDollarIcon className="h-6 w-6 text-green-400"/>} color="border-green-500" />
                <StatCard title="Actes ce mois-ci" value={careActs.length.toString()} icon={<DocumentTextIcon className="h-6 w-6 text-cyan-400"/>} color="border-cyan-500" />
                <StatCard title="Factures ce mois-ci" value={invoices.length.toString()} icon={<UserGroupIcon className="h-6 w-6 text-yellow-400"/>} color="border-yellow-500" />
                <StatCard title="Prochains RDV" value="3" icon={<CalendarIcon className="h-6 w-6 text-purple-400"/>} color="border-purple-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <GlassCard>
                    <h2 className="text-xl font-semibold mb-4 text-cyan-400">Revenus Mensuels</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
                            <XAxis dataKey="name" stroke="#9ca3af" />
                            <YAxis stroke="#9ca3af" />
                            <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', border: '1px solid #4b5563' }} />
                            <Legend />
                            <Line type="monotone" dataKey="Revenu" stroke="#22d3ee" strokeWidth={2} activeDot={{ r: 8 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </GlassCard>
                <GlassCard>
                     <h2 className="text-xl font-semibold mb-4 text-cyan-400">Activité Hebdomadaire</h2>
                     <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={barChartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
                            <XAxis dataKey="name" stroke="#9ca3af" />
                            <YAxis stroke="#9ca3af" />
                             <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', border: '1px solid #4b5563' }} />
                            <Legend />
                            <Bar dataKey="Actes" fill="#0891b2" />
                        </BarChart>
                    </ResponsiveContainer>
                </GlassCard>
            </div>
        </div>
    );
};

export default DashboardPage;

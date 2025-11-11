
import React from 'react';
import {
    ChartBarIcon, UserGroupIcon, CalendarDaysIcon, DocumentTextIcon,
    BanknotesIcon, Cog6ToothIcon, WrenchScrewdriverIcon, CodeBracketIcon,
    ClockIcon, BriefcaseIcon, AcademicCapIcon, InformationCircleIcon,
} from '@heroicons/react/24/outline';
import { User, Page, Role } from '../types';

interface SidebarProps {
    currentPage: Page;
    setCurrentPage: (page: Page) => void;
    currentUser: User | null;
    isOpen: boolean;
    setOpen: (isOpen: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage, currentUser, isOpen }) => {

    const adminNavItems = [
        { page: 'dashboard', label: 'Tableau de Bord', icon: ChartBarIcon },
        { page: 'appointments', label: 'Rendez-vous', icon: CalendarDaysIcon },
        { page: 'patients', label: 'Patients', icon: UserGroupIcon },
        { page: 'nurses', label: 'Infirmiers', icon: BriefcaseIcon },
        { page: 'physicians', label: 'Médecins', icon: AcademicCapIcon },
        { page: 'careActs', label: 'Actes de Soins', icon: DocumentTextIcon },
        { page: 'billing', label: 'Facturation', icon: BanknotesIcon },
        { page: 'clock', label: 'Pointage', icon: ClockIcon },
        { page: 'tools', label: 'Outils', icon: WrenchScrewdriverIcon },
        { page: 'info_care_techniques', label: 'Protocoles', icon: InformationCircleIcon },
        { page: 'settings', label: 'Paramètres', icon: Cog6ToothIcon },
        { page: 'developer', label: 'Développeur', icon: CodeBracketIcon },
    ] as const;
    
    const nurseNavItems = [
        { page: 'dashboard', label: 'Tableau de Bord', icon: ChartBarIcon },
        { page:'appointments', label: 'Mes Rendez-vous', icon: CalendarDaysIcon },
        { page: 'patients', label: 'Mes Patients', icon: UserGroupIcon },
        { page: 'careActs', label: 'Actes de Soins', icon: DocumentTextIcon },
        { page: 'clock', label: 'Pointage', icon: ClockIcon },
        { page: 'tools', label: 'Outils', icon: WrenchScrewdriverIcon },
        { page: 'info_care_techniques', label: 'Protocoles', icon: InformationCircleIcon },
    ] as const;
    
    const navItems = currentUser?.role === Role.Admin ? adminNavItems : nurseNavItems;

    const NavItem = ({ page, label, icon: Icon }: typeof navItems[0]) => (
        <li>
            <a
                href="#"
                onClick={(e) => {
                    e.preventDefault();
                    setCurrentPage(page);
                }}
                className={`flex items-center p-2 rounded-lg transition-colors duration-200 ${
                    currentPage === page
                        ? 'bg-cyan-600 text-white'
                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
            >
                <Icon className="h-6 w-6" />
                <span className="ml-3">{label}</span>
            </a>
        </li>
    );

    return (
        <aside className={`fixed top-0 left-0 z-40 w-64 h-screen transition-transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 bg-gray-800 border-r border-gray-700`}>
            <div className="h-full px-3 py-4 overflow-y-auto bg-gray-800">
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-bold text-cyan-300">GSLIBERAL</h1>
                    <p className="text-sm text-gray-400">Gestion Soins Libéral</p>
                </div>
                <ul className="space-y-2 font-medium">
                    {navItems.map(item => <NavItem key={item.page} {...item} />)}
                </ul>
            </div>
        </aside>
    );
};

export default Sidebar;

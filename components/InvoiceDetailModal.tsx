
import React, { useRef } from 'react';
import { Invoice, Patient, Nurse, CareAct, Settings } from '../types';
import Modal from './Modal';
import { PrinterIcon } from '@heroicons/react/24/outline';

interface InvoiceDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    invoice: Invoice;
    patient: Patient;
    nurse: Nurse;
    careActs: CareAct[];
    settings: Settings;
}

const InvoiceDetailModal: React.FC<InvoiceDetailModalProps> = ({ isOpen, onClose, invoice, patient, nurse, careActs, settings }) => {
    const printRef = useRef<HTMLDivElement>(null);
    
    const handlePrint = () => {
        const printContent = printRef.current?.innerHTML;
        if (printContent) {
            const printWindow = window.open('', '', 'height=800,width=800');
            if (printWindow) {
                printWindow.document.write('<html><head><title>Facture</title>');
                printWindow.document.write(`
                    <style>
                        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; margin: 0; padding: 0; color: #111; }
                        .invoice-box { max-width: 800px; margin: auto; padding: 20px; font-size: 14px; line-height: 1.6; }
                        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px; }
                        .header div:last-child { text-align: right; }
                        .details { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 30px; }
                        .details strong { display: block; margin-bottom: 5px; color: #555; }
                        table { width: 100%; text-align: left; border-collapse: collapse; }
                        table th, table td { padding: 8px; }
                        table thead { background: #f7f7f7; }
                        table thead th { border-bottom: 2px solid #ddd; font-weight: bold; }
                        table tbody tr { border-bottom: 1px solid #eee; }
                        .totals { width: 40%; margin-left: auto; margin-top: 20px; }
                        .totals .row { display: flex; justify-content: space-between; padding: 5px 0; }
                        .totals .total { font-size: 1.2em; font-weight: bold; border-top: 2px solid #333; padding-top: 10px; margin-top: 10px; }
                    </style>
                `);
                printWindow.document.write('</head><body>');
                printWindow.document.write(printContent);
                printWindow.document.write('</body></html>');
                printWindow.document.close();
                printWindow.focus();
                setTimeout(() => {
                    printWindow.print();
                    printWindow.close();
                }, 250);
            }
        }
    };
    
    // FIX: Refactored the local InfoBlock component to be more explicit with React.FC and a props type.
    // This resolves a TypeScript error where the 'children' prop was not being correctly identified.
    const InfoBlock: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
        <div>
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">{title}</h3>
            <div className="mt-1 text-gray-200">{children}</div>
        </div>
    );
    
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Détails de la Facture`}>
            <div>
                 {/* This hidden div is for generating print content */}
                 <div ref={printRef} style={{ display: 'none' }}>
                    <div className="invoice-box">
                        <div className="header">
                            <div>
                                <h1 style={{fontSize: '2em', fontWeight: 'bold', color: '#000'}}>FACTURE</h1>
                                <p>N°: {invoice.id}</p>
                                <p>Date: {new Date(invoice.invoiceDate).toLocaleDateString('fr-FR')}</p>
                            </div>
                            <div>
                                 <p><strong>{nurse.fullName}</strong></p>
                                 <p>{nurse.grade}</p>
                                 <p>{nurse.email}</p>
                            </div>
                        </div>
                        <div className="details">
                            <div>
                                <strong>Facturé à:</strong>
                                {patient.fullName}<br/>
                                {patient.address}<br/>
                                {patient.city}, {patient.country}
                            </div>
                             <div>
                                <strong>Montant dû:</strong> {invoice.total.toFixed(2)} {settings.currency}<br/>
                                <strong>Statut:</strong> Non Payée
                            </div>
                        </div>
                        <table>
                           <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Acte</th>
                                    <th style={{textAlign: 'right'}}>Montant</th>
                                </tr>
                            </thead>
                            <tbody>
                                {careActs.map(act => (
                                    <tr key={act.id}>
                                        <td>{new Date(act.date).toLocaleDateString('fr-FR')}</td>
                                        <td>{act.name}</td>
                                        <td style={{textAlign: 'right'}}>{act.tariff.toFixed(2)} {settings.currency}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div className="totals">
                            <div className="row">
                                <span>Sous-total:</span>
                                <span>{invoice.subtotal.toFixed(2)} {settings.currency}</span>
                            </div>
                             <div className="row">
                                <span>Majoration Nuit ({settings.nightSurchargeRate}%):</span>
                                <span>{invoice.nightSurcharge.toFixed(2)} {settings.currency}</span>
                            </div>
                            <div className="row">
                                <span>Majoration Férié ({settings.holidaySurchargeRate}%):</span>
                                <span>{invoice.holidaySurcharge.toFixed(2)} {settings.currency}</span>
                            </div>
                            <div className="row">
                                <span>Déplacement:</span>
                                <span>{invoice.travelSurcharge.toFixed(2)} {settings.currency}</span>
                            </div>
                            <div className="row total">
                                <span>Total:</span>
                                <span>{invoice.total.toFixed(2)} {settings.currency}</span>
                            </div>
                        </div>
                    </div>
                 </div>

                 {/* This div is for display in the modal */}
                 <div className="p-4 bg-gray-800 text-white">
                    <header className="flex justify-between items-start pb-4 border-b border-gray-600">
                        <div>
                            <h1 className="text-3xl font-bold text-cyan-300">FACTURE</h1>
                            <p className="text-gray-400">N°: {invoice.id}</p>
                            <p className="text-gray-400">Date: {new Date(invoice.invoiceDate).toLocaleDateString('fr-FR')}</p>
                        </div>
                        <div className="text-right">
                             {settings.logoUrl && <img src={settings.logoUrl} alt="logo" className="h-12 mb-2" />}
                             <p className="font-semibold">{nurse.fullName}</p>
                             <p className="text-sm text-gray-400">{nurse.grade}</p>
                             <p className="text-sm text-gray-400">{nurse.email}</p>
                        </div>
                    </header>
                    <section className="grid grid-cols-2 gap-8 my-6">
                        <InfoBlock title="Facturé à">
                             <p className="font-bold">{patient.fullName}</p>
                             <p>{patient.address}</p>
                             <p>{patient.city}, {patient.country}</p>
                             <p>N° Assurance: {patient.insuranceNumber}</p>
                        </InfoBlock>
                         <InfoBlock title="Détails du paiement">
                             <p><span className="font-semibold">Montant dû:</span> {invoice.total.toFixed(2)} {settings.currency}</p>
                             <p><span className="font-semibold">Statut:</span> Non Payée</p>
                        </InfoBlock>
                    </section>
                    <section>
                         <h2 className="text-xl font-semibold text-cyan-400 mb-2">Détail des Actes</h2>
                         <table className="w-full text-left">
                            <thead className="bg-gray-700">
                                <tr>
                                    <th className="p-2">Date</th>
                                    <th className="p-2">Acte</th>
                                    <th className="p-2 text-right">Montant</th>
                                </tr>
                            </thead>
                            <tbody>
                                {careActs.map(act => (
                                    <tr key={act.id} className="border-b border-gray-700">
                                        <td className="p-2">{new Date(act.date).toLocaleDateString('fr-FR')}</td>
                                        <td className="p-2">{act.name}</td>
                                        <td className="p-2 text-right">{act.tariff.toFixed(2)} {settings.currency}</td>
                                    </tr>
                                ))}
                            </tbody>
                         </table>
                    </section>
                     <section className="mt-6 flex justify-end">
                        <div className="w-full max-w-xs space-y-2 text-right">
                            <div className="flex justify-between">
                                <span className="text-gray-400">Sous-total:</span>
                                <span>{invoice.subtotal.toFixed(2)} {settings.currency}</span>
                            </div>
                             <div className="flex justify-between">
                                <span className="text-gray-400">Majoration Nuit ({settings.nightSurchargeRate}%):</span>
                                <span>{invoice.nightSurcharge.toFixed(2)} {settings.currency}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Majoration Férié ({settings.holidaySurchargeRate}%):</span>
                                <span>{invoice.holidaySurcharge.toFixed(2)} {settings.currency}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Déplacement:</span>
                                <span>{invoice.travelSurcharge.toFixed(2)} {settings.currency}</span>
                            </div>
                            <div className="flex justify-between pt-2 border-t border-gray-600">
                                <span className="font-bold text-lg text-cyan-300">Total:</span>
                                <span className="font-bold text-lg text-cyan-300">{invoice.total.toFixed(2)} {settings.currency}</span>
                            </div>
                        </div>
                    </section>
                 </div>

                <div className="mt-6 flex justify-end space-x-4 p-4 border-t border-gray-700">
                    <button type="button" onClick={onClose} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">Fermer</button>
                    <button
                        onClick={handlePrint}
                        className="flex items-center bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                    >
                        <PrinterIcon className="h-5 w-5 mr-2" />
                        Imprimer
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default InvoiceDetailModal;

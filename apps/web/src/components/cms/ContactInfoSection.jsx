import React from 'react';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';

export default function ContactInfoSection({ data = {} }) {
  const {
    heading = 'Get In Touch',
    address = 'Bothra Towers, Sevoke Road, Siliguri, West Bengal 734001',
    phone = '+91 353 250 0000',
    email = 'info@bothrabuildtech.com',
    workingHours = 'Mon - Sat: 9:30 AM - 6:30 PM',
  } = data;

  return (
    <div className="py-20 bg-slate-50 dark:bg-slate-900/60">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="text-3xl font-bold tracking-tight text-center text-slate-900 dark:text-white mb-14">
          {heading}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-amber-400 flex items-center justify-center mb-4">
              <MapPin className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Headquarters</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{address}</p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-amber-400 flex items-center justify-center mb-4">
              <Phone className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Direct Phone</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">{phone}</p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-amber-400 flex items-center justify-center mb-4">
              <Mail className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Inquiries Email</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">{email}</p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-amber-400 flex items-center justify-center mb-4">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Operating Hours</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">{workingHours}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

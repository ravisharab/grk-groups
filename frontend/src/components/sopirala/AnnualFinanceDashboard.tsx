import { Landmark, Wallet, Banknote, Receipt } from 'lucide-react';
import { useState } from 'react';
import {
  annualFinance,
  financialYears,
  formatAmount,
} from '../../data/sopirala/annualFinance';

export default function AnnualFinanceDashboard() {
  const [year, setYear] = useState(financialYears[0]);
  const data = annualFinance[year];

  const styles = [
    {
      icon: Landmark,
      color: 'text-emerald-700',
      background: 'from-white to-emerald-50',
      border: 'border-emerald-200',
      badge: 'bg-emerald-100'
    },
    {
      icon: Wallet,
      color: 'text-sky-700',
      background: 'from-white to-sky-50',
      border: 'border-sky-200',
      badge: 'bg-sky-100'
    },
    {
      icon: Banknote,
      color: 'text-violet-700',
      background: 'from-white to-violet-50',
      border: 'border-violet-200',
      badge: 'bg-violet-100'
    },
    {
      icon: Receipt,
      color: 'text-amber-700',
      background: 'from-white to-amber-50',
      border: 'border-amber-200',
      badge: 'bg-amber-100'
    }
  ];

  const cards = [
    {
      title: 'పంచాయతీకి వచ్చిన మొత్తం నిధులు',
      amount: data.panchayatReceived,
    },
    {
      title: 'సోపిరాలకు కేటాయించిన మొత్తం నిధులు',
      amount: data.villageAllocated,
    },
    {
      title: 'సోపిరాలకు విడుదలైన మొత్తం నిధులు',
      amount: data.villageReleased,
    },
    {
      title: 'సోపిరాలలో చేసిన మొత్తం ఖర్చులు',
      amount: data.villageSpent,
    },
  ];

  return (
    <section className="rounded-2xl border border-[#D4AF37]/40 bg-white p-5 shadow-lg">

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl font-bold text-[#064E3B]">
          మన గ్రామ నిధుల వివరాలు
        </h2>

        <label className="flex items-center gap-2 text-xl font-semibold">
          ఆర్థిక సంవత్సరం

          <select
            value={year}
            onChange={e => setYear(e.target.value)}
            className="rounded-lg border border-[#C9A227] bg-white px-3 py-2"
          >
            {financialYears.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-3 rounded-lg bg-gradient-to-r from-[#064E3B] to-[#047857] p-3 text-center text-xl font-bold text-amber-200">
        {year} వార్షిక ఆదాయ వ్యయ వివరాలు
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card, index) => {
    const style = styles[index];
    const Icon = style.icon;

    return (
          <div
            key={card.title}
            className={`rounded-2xl border ${style.border} bg-gradient-to-br ${style.background} p-5 text-center shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl`}
          >
            <div className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl ${style.badge} ${style.color}`}>
    <Icon size={34} strokeWidth={1.8} />
  </div>

  <p className="text-lg font-bold leading-8 text-[#0B1426]">
              {card.title}
            </p>

            <p className={`my-3 text-xl font-bold ${style.color} md:text-2xl`}>
              {formatAmount(card.amount)}
            </p>

            <p className="text-base text-slate-600">
              {card.amount === null
                ? 'అధికారిక సమాచారం సేకరిస్తున్నాము'
                : 'నమోదు చేసిన వార్షిక మొత్తం'}
            </p>
          </div>
        );})}
      </div>

      <div className="mt-4 rounded-xl border border-[#E8D9AE] bg-[#F0FDF4] p-4">

        <h3 className="mb-3 text-2xl font-bold text-[#064E3B]">
          సోపిరాల వార్షిక ఆర్థిక నివేదిక
        </h3>

        {[
          {
            title: 'గ్రామానికి కేటాయించిన నిధులు',
            amount: data.villageAllocated,
          },
          {
            title: 'గ్రామానికి విడుదలైన నిధులు',
            amount: data.villageReleased,
          },
          {
            title: 'గ్రామంలో చేసిన మొత్తం ఖర్చు',
            amount: data.villageSpent,
          },
        ].map(item => (
          <div
            key={item.title}
            className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8D9AE] py-3 text-xl"
          >
            <span>{item.title}</span>
            <strong className="text-[#064E3B]">
              {formatAmount(item.amount)}
            </strong>
          </div>
        ))}

      </div>

      <p className="mt-3 text-base leading-7 text-slate-600">
        సమాచారం అందలేదు అంటే నిధులు రాలేదని అర్థం కాదు.
        అధికారిక ఆధారాలు అందిన తరువాత మాత్రమే మొత్తాలు నమోదు చేస్తాము.
      </p>

    </section>
  );
}

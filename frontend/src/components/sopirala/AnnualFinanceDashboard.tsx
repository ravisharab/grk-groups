import { useState } from 'react';
import {
  annualFinance,
  financialYears,
  formatAmount,
} from '../../data/sopirala/annualFinance';

export default function AnnualFinanceDashboard() {
  const [year, setYear] = useState(financialYears[0]);
  const data = annualFinance[year];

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
    <section className="rounded-xl border border-green-200 bg-white p-4">

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl font-bold text-green-900">
          మన గ్రామ నిధుల వివరాలు
        </h2>

        <label className="flex items-center gap-2 text-xl font-semibold">
          ఆర్థిక సంవత్సరం

          <select
            value={year}
            onChange={e => setYear(e.target.value)}
            className="rounded-lg border border-green-400 bg-white px-3 py-2"
          >
            {financialYears.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-3 rounded-lg bg-[#123e30] p-3 text-center text-xl font-bold text-amber-200">
        {year} వార్షిక ఆదాయ వ్యయ వివరాలు
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(card => (
          <div
            key={card.title}
            className="rounded-xl border border-green-100 bg-green-50 p-4 text-center"
          >
            <p className="text-lg font-bold leading-8 text-green-950">
              {card.title}
            </p>

            <p className="my-3 text-xl font-bold text-green-900 md:text-2xl">
              {formatAmount(card.amount)}
            </p>

            <p className="text-base text-slate-600">
              {card.amount === null
                ? 'అధికారిక సమాచారం సేకరిస్తున్నాము'
                : 'నమోదు చేసిన వార్షిక మొత్తం'}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-green-200 bg-[#f3f7ee] p-4">

        <h3 className="mb-3 text-2xl font-bold text-green-900">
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
            className="flex flex-wrap items-center justify-between gap-2 border-b border-green-200 py-3 text-xl"
          >
            <span>{item.title}</span>
            <strong className="text-green-900">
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

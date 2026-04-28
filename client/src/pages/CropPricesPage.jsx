import React, { useState, useEffect } from 'react';
import { cropAPI } from '../services/api.service';
import { formatINR } from '../utils';
import toast from 'react-hot-toast';
import { TrendingUp, TrendingDown, RefreshCw, Search } from 'lucide-react';
import { SkeletonCard } from '../components/common/Spinner';

const CropPricesPage = () => {
  const [prices, setPrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await cropAPI.getPrices();
      setPrices(res.prices);
      setLastUpdated(res.updatedAt);
    } catch (e) {
      toast.error('Failed to load prices');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = search
    ? prices.filter(p => p.crop.toLowerCase().includes(search.toLowerCase()) || p.market.toLowerCase().includes(search.toLowerCase()))
    : prices;

  const formatTime = (iso) => {
    if (!iso) return '';
    return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="pb-24 animate-fade-in">
      <div className="hero-gradient px-4 pt-6 pb-8">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-black text-white">Live Crop Prices</h1>
              <p className="text-white/70 text-xs">
                {lastUpdated ? `Updated at ${formatTime(lastUpdated)}` : 'Mandi rates today'}
              </p>
            </div>
            <button
              onClick={() => load(true)}
              disabled={refreshing}
              className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center"
            >
              <RefreshCw className={`w-4 h-4 text-white ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-4 max-w-lg mx-auto space-y-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search crop or market..."
            className="input-field pl-9 py-2 text-sm"
          />
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="card bg-green-50 border-green-100">
            <p className="text-xs text-green-600 font-semibold">📈 Top Gainer</p>
            {prices.length > 0 && (() => {
              const top = [...prices].sort((a,b) => b.change - a.change)[0];
              return <>
                <p className="font-black text-gray-800 text-sm mt-1">{top.crop}</p>
                <p className="text-green-600 font-bold text-xs">+₹{top.change}/qtl</p>
              </>;
            })()}
          </div>
          <div className="card bg-red-50 border-red-100">
            <p className="text-xs text-red-600 font-semibold">📉 Top Loser</p>
            {prices.length > 0 && (() => {
              const bottom = [...prices].sort((a,b) => a.change - b.change)[0];
              return <>
                <p className="font-black text-gray-800 text-sm mt-1">{bottom.crop}</p>
                <p className="text-red-600 font-bold text-xs">₹{bottom.change}/qtl</p>
              </>;
            })()}
          </div>
        </div>

        {/* Price Table */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
          <div className="grid grid-cols-4 bg-gray-50 px-4 py-2 text-[10px] font-bold text-gray-500 uppercase tracking-wider">
            <span>Crop</span>
            <span className="text-right">Price/qtl</span>
            <span className="text-right">Change</span>
            <span className="text-right">Market</span>
          </div>

          {loading ? (
            <div className="p-4 space-y-3">
              {Array(6).fill(0).map((_,i) => (
                <div key={i} className="flex justify-between">
                  <div className="h-4 shimmer rounded w-1/4" />
                  <div className="h-4 shimmer rounded w-1/5" />
                  <div className="h-4 shimmer rounded w-1/6" />
                  <div className="h-4 shimmer rounded w-1/5" />
                </div>
              ))}
            </div>
          ) : filtered.map((item, i) => (
            <div
              key={i}
              className="grid grid-cols-4 px-4 py-3 border-b last:border-0 items-center hover:bg-gray-50 transition-colors"
            >
              <div>
                <p className="font-bold text-gray-800 text-sm">{item.crop}</p>
                <p className="text-gray-400 text-[10px]">per {item.unit}</p>
              </div>
              <p className="text-right font-bold text-gray-800 text-sm">
                ₹{item.price.toLocaleString('en-IN')}
              </p>
              <div className="flex items-center justify-end gap-1">
                {item.change >= 0
                  ? <TrendingUp className="w-3 h-3 text-green-500" />
                  : <TrendingDown className="w-3 h-3 text-red-500" />
                }
                <span className={`text-xs font-bold ${item.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {item.change >= 0 ? '+' : ''}₹{item.change}
                </span>
              </div>
              <p className="text-right text-gray-500 text-xs">{item.market}</p>
            </div>
          ))}
        </div>

        <p className="text-center text-xs text-gray-400">
          Prices are indicative. Verify at your local mandi before trading.
        </p>
      </div>
    </div>
  );
};

export default CropPricesPage;

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { merchants } from '../services/api';
import { Merchant } from '../types';
import MerchantCard from '../components/MerchantCard';
import { Search, Utensils, ShoppingBag, Coffee, Film, Briefcase } from 'lucide-react';

const CATEGORIES = [
  { name: '餐饮', icon: Utensils },
  { name: '购物', icon: ShoppingBag },
  { name: '咖啡', icon: Coffee },
  { name: '娱乐', icon: Film },
  { name: '服务', icon: Briefcase },
];

const Home = () => {
  const [recommendations, setRecommendations] = useState<Merchant[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchMerchants = async () => {
      try {
        const response = await merchants.getAll({ limit: 6 });
        setRecommendations(response.data.data);
      } catch (error) {
        console.error('Failed to fetch merchants:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMerchants();
  }, []);

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="relative bg-orange-600 rounded-2xl overflow-hidden shadow-xl">
        <div className="absolute inset-0 bg-black opacity-30"></div>
        <div className="relative px-6 py-16 sm:px-12 sm:py-24 lg:py-32 text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            发现身边的美好
          </h1>
          <p className="mt-6 max-w-lg mx-auto text-xl text-orange-100 sm:max-w-3xl">
            寻找您所在地区最好的餐厅、商店和服务。
          </p>
          <div className="mt-10 max-w-sm mx-auto sm:max-w-none sm:flex sm:justify-center">
            <div className="w-full sm:max-w-lg relative">
              <input
                type="text"
                className="block w-full rounded-full border-0 py-4 pl-6 pr-12 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-orange-500 sm:text-lg sm:leading-6"
                placeholder="搜索餐厅、咖啡馆..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    window.location.href = `/search?q=${encodeURIComponent(searchTerm)}`;
                  }
                }}
              />
              <Link
                to={`/search?q=${encodeURIComponent(searchTerm)}`}
                className="absolute right-2 top-2 p-2 bg-orange-500 text-white rounded-full hover:bg-orange-600 transition-colors"
              >
                <Search size={24} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Categories */}
      <section>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">浏览分类</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={`/search?category=${encodeURIComponent(cat.name)}`}
              className="flex flex-col items-center p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow cursor-pointer border border-gray-100"
            >
              <div className="p-4 bg-orange-50 rounded-full text-orange-600 mb-3">
                <cat.icon size={32} />
              </div>
              <span className="font-medium text-gray-900">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Recommendations */}
      <section>
        <div className="flex justify-between items-end mb-6">
          <h2 className="text-2xl font-bold text-gray-900">为您推荐</h2>
          <Link to="/search" className="text-orange-600 hover:text-orange-700 font-medium text-sm">
            查看全部 &rarr;
          </Link>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow h-80 animate-pulse">
                <div className="h-48 bg-gray-200 rounded-t-lg"></div>
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {recommendations.map((merchant) => (
              <MerchantCard key={merchant.id} merchant={merchant} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;

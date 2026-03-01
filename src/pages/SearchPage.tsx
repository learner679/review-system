import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { merchants } from '../services/api';
import { Merchant } from '../types';
import MerchantCard from '../components/MerchantCard';
import { Search, Filter } from 'lucide-react';

const CATEGORIES = ['餐饮', '购物', '咖啡', '娱乐', '服务'];

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [results, setResults] = useState<Merchant[]>([]);
  const [loading, setLoading] = useState(true);
  
  const query = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';

  useEffect(() => {
    const fetchMerchants = async () => {
      setLoading(true);
      try {
        const response = await merchants.getAll({ 
          search: query, 
          category: category 
        });
        setResults(response.data.data);
      } catch (error) {
        console.error('Failed to fetch merchants:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMerchants();
  }, [query, category]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const q = formData.get('q') as string;
    setSearchParams({ q, category });
  };

  const handleCategoryChange = (cat: string) => {
    if (category === cat) {
      // Toggle off
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('category');
      setSearchParams(newParams);
    } else {
      setSearchParams({ q: query, category: cat });
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-8">
      {/* Sidebar Filters */}
      <aside className="w-full md:w-64 flex-shrink-0">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center mb-4">
            <Filter size={20} className="text-gray-500 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">筛选</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-2">分类</h3>
              <div className="space-y-2">
                {CATEGORIES.map((cat) => (
                  <label key={cat} className="flex items-center">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                      checked={category === cat}
                      onChange={() => handleCategoryChange(cat)}
                    />
                    <span className="ml-2 text-sm text-gray-600">{cat}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1">
        <div className="mb-6">
          <form onSubmit={handleSearch} className="relative">
            <input
              name="q"
              defaultValue={query}
              type="text"
              className="block w-full rounded-lg border-0 py-3 pl-4 pr-12 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-orange-500 sm:text-sm sm:leading-6"
              placeholder="搜索商户..."
            />
            <button
              type="submit"
              className="absolute right-2 top-2 p-1.5 text-gray-400 hover:text-orange-500"
            >
              <Search size={20} />
            </button>
          </form>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow h-80 animate-pulse"></div>
            ))}
          </div>
        ) : results.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((merchant) => (
              <MerchantCard key={merchant.id} merchant={merchant} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm">
            <p className="text-gray-500 text-lg">没有找到符合条件的商户。</p>
            <button 
              onClick={() => setSearchParams({})}
              className="mt-4 text-orange-600 hover:text-orange-700 font-medium"
            >
              清除所有筛选
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;

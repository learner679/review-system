import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { merchants, reviews } from '../services/api';
import { Merchant, Review } from '../types';
import StarRating from '../components/StarRating';
import ReviewList from '../components/ReviewList';
import ReviewForm from '../components/ReviewForm';
import { MapPin, Phone, Clock, Tag } from 'lucide-react';

const MerchantDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [merchantReviews, setMerchantReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    if (!id) return;
    try {
      const [merchantRes, reviewsRes] = await Promise.all([
        merchants.getById(id),
        reviews.getByMerchantId(id)
      ]);
      setMerchant(merchantRes.data.data);
      setMerchantReviews(reviewsRes.data.data);
    } catch (error) {
      console.error('Failed to fetch merchant details:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  if (loading) {
    return <div className="text-center py-12">加载中...</div>;
  }

  if (!merchant) {
    return <div className="text-center py-12">未找到商户</div>;
  }

  const images = merchant.images ? JSON.parse(merchant.images) : [];
  const mainImage = images.length > 0 ? images[0] : 'https://via.placeholder.com/800x400?text=No+Image';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="h-64 sm:h-80 w-full relative">
          <img src={mainImage} alt={merchant.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-6 sm:p-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">{merchant.name}</h1>
            <div className="flex items-center text-white/90 space-x-4">
              <span className="bg-orange-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                {merchant.category}
              </span>
              <div className="flex items-center bg-black/30 px-3 py-1 rounded-full backdrop-blur-sm">
                <StarRating rating={merchant.average_rating} />
                <span className="ml-2 text-sm">({merchant.review_count} 条评论)</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-3">关于商户</h2>
              <p className="text-gray-600 leading-relaxed">
                {merchant.description || '暂无简介。'}
              </p>
            </div>
            
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">评论列表</h2>
              <ReviewList reviews={merchantReviews} />
            </div>
          </div>
          
          <div className="space-y-6">
            <div className="bg-gray-50 p-6 rounded-xl space-y-4">
              <h3 className="font-semibold text-gray-900 border-b pb-2">商户信息</h3>
              
              <div className="flex items-start text-gray-600">
                <MapPin className="w-5 h-5 mr-3 mt-0.5 text-orange-500" />
                <span>{merchant.address}</span>
              </div>
              
              {merchant.phone && (
                <div className="flex items-center text-gray-600">
                  <Phone className="w-5 h-5 mr-3 text-orange-500" />
                  <span>{merchant.phone}</span>
                </div>
              )}
              
              {merchant.business_hours && (
                <div className="flex items-start text-gray-600">
                  <Clock className="w-5 h-5 mr-3 mt-0.5 text-orange-500" />
                  <span>{merchant.business_hours}</span>
                </div>
              )}
              
              <div className="flex items-center text-gray-600">
                <Tag className="w-5 h-5 mr-3 text-orange-500" />
                <span>{merchant.category}</span>
              </div>
            </div>

            <ReviewForm merchantId={merchant.id} onSuccess={fetchData} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MerchantDetail;

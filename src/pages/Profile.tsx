import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { Navigate } from 'react-router-dom';
import api from '../services/api';
import { Review } from '../types';
import StarRating from '../components/StarRating';
import { User, Mail } from 'lucide-react';

const Profile = () => {
  const { user, isAuthenticated } = useAuthStore();
  const [myReviews, setMyReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyReviews = async () => {
      if (!user) return;
      try {
        const response = await api.get(`/reviews?userId=${user.id}`);
        setMyReviews(response.data.data);
      } catch (error) {
        console.error('Failed to fetch my reviews:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMyReviews();
  }, [user]);

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-lg shadow-sm p-8">
        <div className="flex items-center space-x-6">
          <div className="h-24 w-24 rounded-full bg-orange-100 flex items-center justify-center text-orange-500 text-3xl font-bold">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.username} className="h-24 w-24 rounded-full" />
            ) : (
              user?.username.charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{user?.username}</h1>
            <div className="flex items-center text-gray-500 mt-2">
              <Mail className="w-4 h-4 mr-2" />
              <span>{user?.email}</span>
            </div>
            <div className="flex items-center text-gray-500 mt-1">
              <User className="w-4 h-4 mr-2" />
              <span className="capitalize">{user?.role}</span>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-6">我的评论</h2>
        {loading ? (
          <div>加载中...</div>
        ) : myReviews.length > 0 ? (
          <div className="space-y-6">
            {myReviews.map((review) => (
              <div key={review.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-gray-900">{review.merchant_name}</h3>
                  <span className="text-sm text-gray-500">{new Date(review.created_at).toLocaleDateString()}</span>
                </div>
                <div className="mb-3">
                  <StarRating rating={review.rating} />
                </div>
                <p className="text-gray-700 text-sm">{review.content}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg">
            <p className="text-gray-500">您还没有发表过评论。</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;

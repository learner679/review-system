import React from 'react';
import { Review } from '../types';
import StarRating from './StarRating';
import { User } from 'lucide-react';

interface ReviewListProps {
  reviews: Review[];
}

const ReviewList: React.FC<ReviewListProps> = ({ reviews }) => {
  if (reviews.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        暂无评论，快来抢沙发吧！
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {reviews.map((review) => (
        <div key={review.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-start justify-between">
            <div className="flex items-center">
              <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                {review.avatar ? (
                  <img src={review.avatar} alt="User" className="h-10 w-10 rounded-full" />
                ) : (
                  <User size={20} />
                )}
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">{review.username || '匿名用户'}</p>
                <div className="flex items-center text-xs text-gray-500 mt-0.5">
                  <span>{new Date(review.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
            <StarRating rating={review.rating} size={16} />
          </div>
          <div className="mt-4">
            <p className="text-gray-700 text-sm leading-relaxed">{review.content}</p>
          </div>
          {review.images && (
            <div className="mt-4 flex gap-2 overflow-x-auto">
              {JSON.parse(review.images).map((img: string, idx: number) => (
                <img key={idx} src={img} alt="Review" className="h-20 w-20 object-cover rounded-md" />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default ReviewList;

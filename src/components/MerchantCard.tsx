import React from 'react';
import { Link } from 'react-router-dom';
import { Merchant } from '../types';
import StarRating from './StarRating';
import { MapPin, Phone } from 'lucide-react';

interface MerchantCardProps {
  merchant: Merchant;
}

const MerchantCard: React.FC<MerchantCardProps> = ({ merchant }) => {
  const images = merchant.images ? JSON.parse(merchant.images) : [];
  const mainImage = images.length > 0 ? images[0] : 'https://via.placeholder.com/400x300?text=No+Image';

  return (
    <Link to={`/merchants/${merchant.id}`} className="block group">
      <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
        <div className="h-48 w-full overflow-hidden">
          <img
            src={mainImage}
            alt={merchant.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        <div className="p-4">
          <div className="flex justify-between items-start">
            <h3 className="text-lg font-semibold text-gray-900 truncate">{merchant.name}</h3>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
              {merchant.category}
            </span>
          </div>
          <div className="mt-2 flex items-center">
            <StarRating rating={merchant.average_rating} />
            <span className="text-xs text-gray-500 ml-1">({merchant.review_count} 条评论)</span>
          </div>
          <div className="mt-2 space-y-1">
            <div className="flex items-center text-sm text-gray-500">
              <MapPin size={14} className="mr-1" />
              <span className="truncate">{merchant.address}</span>
            </div>
            {merchant.phone && (
              <div className="flex items-center text-sm text-gray-500">
                <Phone size={14} className="mr-1" />
                <span>{merchant.phone}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default MerchantCard;

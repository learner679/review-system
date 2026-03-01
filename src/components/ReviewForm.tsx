import React from 'react';
import { useForm } from 'react-hook-form';
import { reviews } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { Star } from 'lucide-react';

interface ReviewFormProps {
  merchantId: string;
  onSuccess: () => void;
}

const ReviewForm: React.FC<ReviewFormProps> = ({ merchantId, onSuccess }) => {
  const { register, handleSubmit, setValue, watch, reset, formState: { errors, isSubmitting } } = useForm();
  const { isAuthenticated } = useAuthStore();
  const [rating, setRating] = React.useState(0);
  const [hoverRating, setHoverRating] = React.useState(0);

  const onSubmit = async (data: any) => {
    try {
      await reviews.create({
        merchantId,
        rating,
        content: data.content,
      });
      reset();
      setRating(0);
      onSuccess();
    } catch (error) {
      console.error('Failed to submit review:', error);
      alert('评论提交失败，请重试。');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="bg-gray-50 p-6 rounded-lg text-center border border-gray-200">
        <p className="text-gray-600">请 <a href="/login" className="text-orange-600 hover:underline">登录</a> 后发表评论。</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <h3 className="text-lg font-medium text-gray-900 mb-4">写评论</h3>
      
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">评分</label>
        <div className="flex items-center space-x-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              className="focus:outline-none"
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={() => setRating(star)}
            >
              <Star
                size={24}
                className={`${
                  star <= (hoverRating || rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
                } transition-colors`}
              />
            </button>
          ))}
        </div>
        {rating === 0 && <p className="mt-1 text-xs text-gray-500">请选择评分</p>}
      </div>

      <div className="mb-4">
        <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
          评论内容（最多200字）
        </label>
        <textarea
          id="content"
          rows={4}
          maxLength={200}
          {...register('content', { required: '请输入评论内容', maxLength: 200 })}
          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm p-3 border"
          placeholder="分享您的体验..."
        />
        {errors.content && <p className="mt-1 text-sm text-red-600">{errors.content.message as string}</p>}
        <p className="text-right text-xs text-gray-500 mt-1">
          {watch('content')?.length || 0}/200
        </p>
      </div>

      <button
        type="submit"
        disabled={isSubmitting || rating === 0}
        className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? '提交中...' : '提交评论'}
      </button>
    </form>
  );
};

export default ReviewForm;

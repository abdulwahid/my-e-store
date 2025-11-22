'use client';

import { useState, useEffect } from 'react';
import { 
  MessageSquare,
  Search,
  Filter,
  Download,
  Eye,
  Star,
  ThumbsUp,
  ThumbsDown,
  Flag,
  CheckCircle,
  XCircle,
  AlertTriangle,
  TrendingUp,
  Users,
  Package,
  ChevronDown,
  RefreshCw,
  Loader2,
  Clock
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/contexts/toast-context';
import { ReviewDetailModal } from '@/components/admin/ReviewDetailModal';

interface Review {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  title?: string;
  body?: string;
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
  product?: {
    id: string;
    title: string; // Product entity uses "title" not "name"
    vendor?: {
      id: string;
      name: string;
    };
  };
}

export default function AdminReviewsPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [ratingFilter, setRatingFilter] = useState<string>('ALL');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const isRefresh = !loading;
      if (isRefresh) setRefreshing(true);

      const params = new URLSearchParams();
      if (statusFilter !== 'ALL') params.append('status', statusFilter);
      if (searchTerm) params.append('search', searchTerm);

      const response = await fetch(`/api/admin/reviews?${params.toString()}`, {
        credentials: 'include'
      });

      if (response.ok) {
        const result = await response.json();
        // Backend returns { data: { data: reviews[], pagination: {...} } }
        const reviewsData = result.data?.data || result.data || [];
        console.log('Fetched reviews:', reviewsData); // Debug log
        console.log('First review product:', reviewsData[0]?.product); // Debug product
        setReviews(Array.isArray(reviewsData) ? reviewsData : []);
      } else {
        console.error('Failed to fetch reviews');
        setReviews([]);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
      setReviews([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleViewReview = (review: Review) => {
    setSelectedReview(review);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedReview(null);
  };

  const moderateReview = async (reviewId: string, action: 'approve' | 'reject' | 'flag', reason?: string) => {
    try {
      setActionLoading(reviewId);
      
      const response = await fetch(`/api/admin/reviews/${reviewId}/moderate`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ action, reason }),
      });

      if (response.ok) {
        await fetchReviews();
        handleCloseModal(); // Close modal after successful action
        
        // Show success toast based on action
        const actionMessages = {
          approve: { title: 'Review Approved', message: 'The review has been approved successfully' },
          reject: { title: 'Review Rejected', message: 'The review has been rejected' },
          flag: { title: 'Review Flagged', message: 'The review has been flagged for moderation' }
        };
        
        showToast({
          type: 'success',
          title: actionMessages[action].title,
          message: actionMessages[action].message,
          duration: 3000
        });
      } else {
        const data = await response.json();
        showToast({
          type: 'error',
          title: 'Moderation Failed',
          message: data.error || 'Failed to moderate review. Please try again.',
          duration: 4000
        });
      }
    } catch (error) {
      console.error('Error moderating review:', error);
      showToast({
        type: 'error',
        title: 'Error',
        message: 'An unexpected error occurred. Please try again.',
        duration: 4000
      });
    } finally {
      setActionLoading(null);
    }
  };

  const filteredReviews = (Array.isArray(reviews) ? reviews : []).filter(review => {
    const matchesSearch = review.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         review.body?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         review.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         review.product?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'ALL' || 
                         (statusFilter === 'APPROVED' && review.isApproved) ||
                         (statusFilter === 'PENDING' && !review.isApproved);
    
    const matchesRating = ratingFilter === 'ALL' || review.rating.toString() === ratingFilter;
    
    return matchesSearch && matchesStatus && matchesRating;
  });

  const getStatusColor = (isApproved: boolean) => {
    return isApproved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800';
  };

  const getStatusIcon = (isApproved: boolean) => {
    return isApproved ? <CheckCircle className="h-3 w-3" /> : <Clock className="h-3 w-3" />;
  };

  const renderStars = (rating: number) => {
    return [...Array(5)].map((_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="p-8">
          <div className="flex items-center justify-center h-64">
                      <div className="flex items-center space-x-2">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
              <span className="text-lg text-gray-600">Loading reviews...</span>
            </div>
          </div>
        </div>
      </div>
  );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-8">
      {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Review Management</h1>
              <p className="text-gray-600">Moderate and manage customer reviews</p>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => fetchReviews()}
                disabled={refreshing}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2 disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
              </button>

              <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2">
                <Download className="h-4 w-4" />
                <span>Export</span>
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Reviews</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{reviews.length}</p>
      </div>
              <div className="p-3 bg-blue-100 rounded-lg">
              <MessageSquare className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
            <div>
                <p className="text-sm font-medium text-gray-600">Approved</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {reviews.filter(r => r.isApproved).length}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {reviews.filter(r => !r.isApproved).length}
                </p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                <p className="text-sm font-medium text-gray-600">Avg Rating</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {reviews.length > 0 
                    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
                    : '0.0'
                  }
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Star className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search reviews..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-80"
                  />
                </div>

              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
                >
                  <option value="ALL">All Status</option>
                  <option value="APPROVED">Approved</option>
                  <option value="PENDING">Pending</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 pointer-events-none" />
              </div>

              <div className="relative">
                <select
                  value={ratingFilter}
                  onChange={(e) => setRatingFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
                >
                  <option value="ALL">All Ratings</option>
                  <option value="5">5 Stars</option>
                  <option value="4">4 Stars</option>
                  <option value="3">3 Stars</option>
                  <option value="2">2 Stars</option>
                  <option value="1">1 Star</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 pointer-events-none" />
              </div>
            </div>

            <div className="text-sm text-gray-600">
              Showing {filteredReviews.length} of {reviews.length} reviews
              </div>
          </div>
        </div>

        {/* Reviews Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="overflow-x-auto">
            {filteredReviews.length > 0 ? (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Review
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rating
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                  {filteredReviews.map((review) => (
                  <tr key={review.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="max-w-xs">
                          {review.title && (
                            <div className="text-sm font-medium text-gray-900 mb-1">
                              {review.title}
                            </div>
                          )}
                          {review.body && (
                            <div className="text-sm text-gray-500">
                              {review.body.length > 100 
                                ? `${review.body.substring(0, 100)}...`
                                : review.body
                              }
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{review.product?.title || 'Unknown Product'}</div>
                        <div className="text-sm text-gray-500">{review.product?.vendor?.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{review.user?.name || 'Anonymous'}</div>
                        <div className="text-sm text-gray-500">{review.user?.email}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-1">
                          {renderStars(review.rating)}
                          <span className="ml-2 text-sm text-gray-600">({review.rating})</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(review.isApproved)}`}>
                          {getStatusIcon(review.isApproved)}
                          <span className="ml-1">{review.isApproved ? 'Approved' : 'Pending'}</span>
                      </span>
                    </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(review.createdAt)}
                    </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button 
                            onClick={() => handleViewReview(review)}
                          className="text-blue-600 hover:text-blue-900"
                            title="View Review"
                        >
                          <Eye className="h-4 w-4" />
                          </button>
                          
                          {!review.isApproved ? (
                                  <button
                              onClick={() => moderateReview(review.id, 'approve')}
                              disabled={actionLoading === review.id}
                              className="text-green-600 hover:text-green-900 disabled:opacity-50"
                              title="Approve Review"
                            >
                              {actionLoading === review.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <CheckCircle className="h-4 w-4" />
                              )}
                            </button>
                          ) : (
                                <button
                              onClick={() => moderateReview(review.id, 'reject')}
                              disabled={actionLoading === review.id}
                              className="text-red-600 hover:text-red-900 disabled:opacity-50"
                              title="Reject Review"
                            >
                              {actionLoading === review.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <XCircle className="h-4 w-4" />
                              )}
                            </button>
                          )}
                          
                              <button
                            onClick={() => moderateReview(review.id, 'flag', 'Flagged for manual review')}
                            disabled={actionLoading === review.id}
                            className="text-orange-600 hover:text-orange-900 disabled:opacity-50"
                            title="Flag Review"
                          >
                            {actionLoading === review.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Flag className="h-4 w-4" />
                            )}
                              </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            ) : (
              <div className="p-8 text-center">
                <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews found</h3>
                <p className="text-gray-500">
                  {searchTerm || statusFilter !== 'ALL' || ratingFilter !== 'ALL'
                    ? 'Try adjusting your search or filters'
                    : 'Reviews will appear here once customers start leaving feedback'
                  }
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Review Detail Modal */}
      <ReviewDetailModal
        review={selectedReview}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onModerate={(action, reason) => {
          if (selectedReview) {
            moderateReview(selectedReview.id, action, reason);
          }
        }}
        isLoading={actionLoading === selectedReview?.id}
      />
    </div>
  );
}
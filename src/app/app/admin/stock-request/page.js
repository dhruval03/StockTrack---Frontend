'use client'
import { useEffect, useState } from 'react'
import { ArrowRightLeft, Search, CheckCircle, XCircle, Clock, Eye, Ban } from 'lucide-react'
import {
    fetchAllTransferRequests,
    approveTransferRequest,
    rejectTransferRequest,
    getTransferRequestStats
} from '@/app/lib/transferRequestApi'
import { getAuth, logout } from '@/app/utils/auth'

export default function ManageTransferRequestsPage() {
    const [requests, setRequests] = useState([])
    const [filteredRequests, setFilteredRequests] = useState([])
    const [stats, setStats] = useState(null)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('ALL')
    const [showDetailsModal, setShowDetailsModal] = useState(false)
    const [showRejectModal, setShowRejectModal] = useState(false)
    const [selectedRequest, setSelectedRequest] = useState(null)
    const [rejectReason, setRejectReason] = useState('')

    useEffect(() => {
        const auth = getAuth()
        if (!auth?.token || auth?.user?.role !== 'ADMIN') {
            logout()
        } else {
            loadData()
        }
    }, [])

    useEffect(() => {
        let filtered = requests
        
        if (searchTerm) {
            filtered = filtered.filter(req => 
                req.requestNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                req.fromWarehouse.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                req.toWarehouse.name.toLowerCase().includes(searchTerm.toLowerCase())
            )
        }
        
        if (statusFilter !== 'ALL') {
            filtered = filtered.filter(req => req.status === statusFilter)
        }
        
        setFilteredRequests(filtered)
    }, [requests, searchTerm, statusFilter])

    const loadData = async () => {
        try {
            setLoading(true)
            const [requestsData, statsData] = await Promise.all([
                fetchAllTransferRequests(),
                getTransferRequestStats()
            ])
            setRequests(requestsData)
            setFilteredRequests(requestsData)
            setStats(statsData)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const handleApprove = async (id) => {
        if (!confirm('Are you sure you want to approve this transfer request? This will move the inventory between warehouses.')) return
        try {
            setError('')
            setSuccess('')
            await approveTransferRequest(id)
            setSuccess('Transfer request approved and completed successfully!')
            loadData()
        } catch (err) {
            setError(err.message)
        }
    }

    const openRejectModal = (request) => {
        setSelectedRequest(request)
        setRejectReason('')
        setShowRejectModal(true)
    }

    const handleReject = async () => {
        try {
            setError('')
            setSuccess('')
            await rejectTransferRequest(selectedRequest.id, rejectReason)
            setSuccess('Transfer request rejected successfully!')
            setShowRejectModal(false)
            loadData()
        } catch (err) {
            setError(err.message)
        }
    }

    const openDetailsModal = (request) => {
        setSelectedRequest(request)
        setShowDetailsModal(true)
    }

    const getStatusBadge = (status) => {
        const badges = {
            PENDING: { text: 'Pending', class: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' },
            APPROVED: { text: 'Approved', class: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' },
            COMPLETED: { text: 'Completed', class: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' },
            REJECTED: { text: 'Rejected', class: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' },
            CANCELLED: { text: 'Cancelled', class: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200' },
        }
        return badges[status] || badges.PENDING
    }

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-background transition-colors duration-300">
                <div className="flex items-center justify-center min-h-screen">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50">
            {/* Header */}
            <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="inventory-card p-3 shadow-sm">
                                <ArrowRightLeft className="w-7 h-7 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-black">Transfer Requests</h1>
                                <p className="text-base text-secondary mt-1">Review and manage inventory transfer requests</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Stats Cards */}
                {stats && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
                        <div className="inventory-card p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-secondary mb-1">Total Requests</p>
                                    <p className="text-3xl font-bold text-foreground">{stats.total}</p>
                                </div>
                                <ArrowRightLeft className="w-10 h-10 text-primary" />
                            </div>
                        </div>
                        <div className="inventory-card p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-secondary mb-1">Pending</p>
                                    <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
                                </div>
                                <Clock className="w-10 h-10 text-yellow-600" />
                            </div>
                        </div>
                        <div className="inventory-card p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-secondary mb-1">Completed</p>
                                    <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
                                </div>
                                <CheckCircle className="w-10 h-10 text-green-600" />
                            </div>
                        </div>
                        <div className="inventory-card p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-secondary mb-1">Rejected</p>
                                    <p className="text-3xl font-bold text-red-600">{stats.rejected}</p>
                                </div>
                                <XCircle className="w-10 h-10 text-red-600" />
                            </div>
                        </div>
                        <div className="inventory-card p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-secondary mb-1">Cancelled</p>
                                    <p className="text-3xl font-bold text-gray-600">{stats.cancelled}</p>
                                </div>
                                <Ban className="w-10 h-10 text-gray-600" />
                            </div>
                        </div>
                    </div>
                )}

                {/* Success/Error Messages */}
                {success && (
                    <div className="inventory-card p-4 mb-8 border-l-4 border-green-500 bg-green-50 dark:bg-green-900/20 shadow-sm">
                        <p className="text-green-700 dark:text-green-300 font-medium">{success}</p>
                    </div>
                )}

                {error && (
                    <div className="inventory-card p-4 mb-8 border-l-4 border-error bg-red-50 dark:bg-red-900/20 shadow-sm">
                        <p className="text-error font-medium">{error}</p>
                    </div>
                )}

                {/* Controls */}
                <div className="inventory-card p-6 mb-8 shadow-sm">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary w-5 h-5" />
                            <input
                                type="text"
                                placeholder="Search requests..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-11 pr-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all min-w-40"
                        >
                            <option value="ALL">All Status</option>
                            <option value="PENDING">Pending</option>
                            <option value="APPROVED">Approved</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="REJECTED">Rejected</option>
                            <option value="CANCELLED">Cancelled</option>
                        </select>
                    </div>
                </div>

                {/* Requests Table */}
                <div className="inventory-card overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="inventory-table-header">
                                <tr>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Request #</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">From</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">To</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Items</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Requested By</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Date</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Status</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filteredRequests.map((request) => {
                                    const statusBadge = getStatusBadge(request.status)
                                    return (
                                        <tr key={request.id} className="hover:bg-muted/50 transition-colors">
                                            <td className="px-6 py-5">
                                                <span className="font-semibold text-foreground">{request.requestNumber}</span>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div>
                                                    <div className="font-medium text-foreground">{request.fromWarehouse.name}</div>
                                                    <div className="text-sm text-secondary">{request.fromWarehouse.location}</div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div>
                                                    <div className="font-medium text-foreground">{request.toWarehouse.name}</div>
                                                    <div className="text-sm text-secondary">{request.toWarehouse.location}</div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                                    {request.items.length} item{request.items.length !== 1 ? 's' : ''}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div>
                                                    <div className="font-medium text-foreground">{request.createdBy.name}</div>
                                                    <div className="text-sm text-secondary">{request.createdBy.role}</div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 text-secondary text-sm">
                                                {formatDate(request.createdAt)}
                                            </td>
                                            <td className="px-6 py-5">
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${statusBadge.class}`}>
                                                    {statusBadge.text}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex items-center space-x-2">
                                                    <button
                                                        onClick={() => openDetailsModal(request)}
                                                        className="p-2.5 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/20 rounded-lg transition-all hover:scale-105"
                                                        title="View details"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </button>
                                                    {request.status === 'PENDING' && (
                                                        <>
                                                            <button
                                                                onClick={() => handleApprove(request.id)}
                                                                className="p-2.5 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/20 rounded-lg transition-all hover:scale-105"
                                                                title="Approve request"
                                                            >
                                                                <CheckCircle className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => openRejectModal(request)}
                                                                className="p-2.5 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition-all hover:scale-105"
                                                                title="Reject request"
                                                            >
                                                                <XCircle className="w-4 h-4" />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>

                        {filteredRequests.length === 0 && (
                            <div className="text-center py-16">
                                <ArrowRightLeft className="w-20 h-20 text-secondary mx-auto mb-6" />
                                <h3 className="text-xl font-semibold text-foreground mb-3">No transfer requests found</h3>
                                <p className="text-secondary text-base">
                                    {searchTerm || statusFilter !== 'ALL'
                                        ? 'Try adjusting your search or filters'
                                        : 'Transfer requests from managers will appear here'
                                    }
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Details Modal */}
            {showDetailsModal && selectedRequest && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="inventory-card w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-xl">
                        <div className="p-8">
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-2xl font-bold text-foreground">Transfer Request Details</h2>
                                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusBadge(selectedRequest.status).class}`}>
                                    {getStatusBadge(selectedRequest.status).text}
                                </span>
                            </div>

                            <div className="space-y-6">
                                {/* Request Info */}
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="text-sm font-semibold text-secondary">Request Number</label>
                                        <p className="text-lg font-bold text-foreground mt-1">{selectedRequest.requestNumber}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-semibold text-secondary">Date Created</label>
                                        <p className="text-lg font-medium text-foreground mt-1">{formatDate(selectedRequest.createdAt)}</p>
                                    </div>
                                </div>

                                {/* Warehouse Info */}
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="inventory-card p-4 bg-blue-50 dark:bg-blue-900/20">
                                        <label className="text-sm font-semibold text-secondary">From Warehouse</label>
                                        <p className="text-lg font-bold text-foreground mt-1">{selectedRequest.fromWarehouse.name}</p>
                                        <p className="text-sm text-secondary">{selectedRequest.fromWarehouse.location}</p>
                                    </div>
                                    <div className="inventory-card p-4 bg-green-50 dark:bg-green-900/20">
                                        <label className="text-sm font-semibold text-secondary">To Warehouse</label>
                                        <p className="text-lg font-bold text-foreground mt-1">{selectedRequest.toWarehouse.name}</p>
                                        <p className="text-sm text-secondary">{selectedRequest.toWarehouse.location}</p>
                                    </div>
                                </div>

                                {/* Requested By */}
                                <div>
                                    <label className="text-sm font-semibold text-secondary">Requested By</label>
                                    <div className="flex items-center space-x-3 mt-2">
                                        <div className="w-10 h-10 bg-gradient-to-r from-primary to-accent text-white rounded-full flex items-center justify-center font-semibold">
                                            {selectedRequest.createdBy.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-foreground">{selectedRequest.createdBy.name}</p>
                                            <p className="text-sm text-secondary">{selectedRequest.createdBy.role}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Reason */}
                                {selectedRequest.reason && (
                                    <div>
                                        <label className="text-sm font-semibold text-secondary">Reason</label>
                                        <p className="text-foreground mt-2 p-4 bg-muted rounded-lg">{selectedRequest.reason}</p>
                                    </div>
                                )}

                                {/* Items */}
                                <div>
                                    <label className="text-sm font-semibold text-secondary mb-3 block">Items to Transfer</label>
                                    <div className="space-y-2">
                                        {selectedRequest.items.map((item, index) => (
                                            <div key={index} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-10 h-10 bg-gradient-to-r from-primary to-accent text-white rounded-full flex items-center justify-center font-semibold">
                                                        {item.inventory.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-foreground">{item.inventory.name}</p>
                                                        <p className="text-sm text-secondary">SKU: {item.inventory.sku}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-xl font-bold text-foreground">{item.quantity}</p>
                                                    <p className="text-sm text-secondary">{item.inventory.unit}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Approval Info */}
                                {selectedRequest.approvedBy && (
                                    <div>
                                        <label className="text-sm font-semibold text-secondary">
                                            {selectedRequest.status === 'REJECTED' ? 'Rejected By' : 'Approved By'}
                                        </label>
                                        <div className="flex items-center space-x-3 mt-2">
                                            <div className="w-10 h-10 bg-gradient-to-r from-primary to-accent text-white rounded-full flex items-center justify-center font-semibold">
                                                {selectedRequest.approvedBy.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-foreground">{selectedRequest.approvedBy.name}</p>
                                                <p className="text-sm text-secondary">{formatDate(selectedRequest.approvedAt)}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-4 pt-8">
                                <button
                                    onClick={() => setShowDetailsModal(false)}
                                    className="flex-1 px-6 py-3 border border-border text-foreground rounded-lg hover:bg-muted transition-all font-medium"
                                >
                                    Close
                                </button>
                                {selectedRequest.status === 'PENDING' && (
                                    <>
                                        <button
                                            onClick={() => {
                                                setShowDetailsModal(false)
                                                handleApprove(selectedRequest.id)
                                            }}
                                            className="flex-1 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg transition-all font-medium shadow-sm hover:shadow-md flex items-center justify-center gap-2"
                                        >
                                            <CheckCircle className="w-5 h-5" />
                                            Approve
                                        </button>
                                        <button
                                            onClick={() => {
                                                setShowDetailsModal(false)
                                                openRejectModal(selectedRequest)
                                            }}
                                            className="flex-1 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg transition-all font-medium shadow-sm hover:shadow-md flex items-center justify-center gap-2"
                                        >
                                            <XCircle className="w-5 h-5" />
                                            Reject
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Reject Modal */}
            {showRejectModal && selectedRequest && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="inventory-card w-full max-w-lg shadow-xl">
                        <div className="p-8">
                            <h2 className="text-2xl font-bold text-foreground mb-6">Reject Transfer Request</h2>
                            <p className="text-secondary mb-6">
                                Are you sure you want to reject request <span className="font-semibold text-foreground">{selectedRequest.requestNumber}</span>?
                            </p>

                            <div className="mb-6">
                                <label className="block text-sm font-semibold text-foreground mb-3">
                                    Reason for Rejection (Optional)
                                </label>
                                <textarea
                                    placeholder="Enter reason for rejection..."
                                    value={rejectReason}
                                    onChange={(e) => setRejectReason(e.target.value)}
                                    className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                    rows="4"
                                />
                            </div>

                            <div className="flex gap-4">
                                <button
                                    onClick={() => setShowRejectModal(false)}
                                    className="flex-1 px-6 py-3 border border-border text-foreground rounded-lg hover:bg-muted transition-all font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleReject}
                                    className="flex-1 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg transition-all font-medium shadow-sm hover:shadow-md"
                                >
                                    Reject Request
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
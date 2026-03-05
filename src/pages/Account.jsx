import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../supabaseClient';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import OrderCard from '../components/OrderCard';
import { toast } from 'sonner';
import { Camera, MessageSquare, X } from 'lucide-react';

export default function Account({ session }) {
    const [tab, setTab] = useState('orders');
    const [orders, setOrders] = useState([]);
    const [profile, setProfile] = useState({ phone: '', default_address: '', full_name: '', avatar_url: '' });
    const [uploading, setUploading] = useState(false);
    const [showFeedback, setShowFeedback] = useState(false);
    const [feedback, setFeedback] = useState('');
    const [feedbackRating, setFeedbackRating] = useState(5);
    const fileInputRef = useRef(null);
    const user = session.user;

    useEffect(() => {
        supabase.from('orders').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
            .then(({ data }) => setOrders(data || []));
        supabase.from('profiles').select('*').eq('id', user.id).single()
            .then(({ data }) => {
                if (data) setProfile({
                    phone: data.phone || '',
                    default_address: data.default_address || '',
                    full_name: data.full_name || '',
                    avatar_url: data.avatar_url || '',
                });
            });
    }, [user]);

    const handleCancel = async (order) => {
        await supabase.from('orders').update({ status: 'Cancelled' }).eq('id', order.id);
        setOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: 'Cancelled' } : o));
        toast.success('Order cancelled.');
    };

    const handleSave = async () => {
        await supabase.from('profiles').upsert({ id: user.id, ...profile });
        toast.success('Profile saved!');
    };

    const handleAvatarUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploading(true);
        const fileExt = file.name.split('.').pop();
        const filePath = 'avatars/' + user.id + '.' + fileExt;
        const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file, { upsert: true });
        if (uploadError) {
            toast.error('Upload failed: ' + uploadError.message);
            setUploading(false);
            return;
        }
        const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
        const avatarUrl = data.publicUrl;
        setProfile(prev => ({ ...prev, avatar_url: avatarUrl }));
        await supabase.from('profiles').upsert({ id: user.id, avatar_url: avatarUrl });
        toast.success('Profile picture updated!');
        setUploading(false);
    };

    const handleFeedbackSubmit = async () => {
        if (!feedback.trim()) { toast.error('Please write a message.'); return; }
        const { error } = await supabase.from('feedbacks').insert([{
            user_id: user.id,
            user_email: user.email,
            user_name: profile.full_name || user.email,
            message: feedback,
            rating: feedbackRating
        }]);
        if (error) { toast.error('Failed to submit: ' + error.message); return; }
        toast.success('Feedback sent!');
        setFeedback('');
        setFeedbackRating(5);
        setShowFeedback(false);
    };
    const initials = profile.full_name ? profile.full_name[0].toUpperCase() : user.email?.[0]?.toUpperCase();

    return (
        <div className="max-w-lg mx-auto px-4 py-5">

            {/* Profile Header */}
            <div className="flex items-center gap-4 mb-6">
                <div
                    className="relative flex-shrink-0 cursor-pointer"
                    onClick={() => tab === 'profile' && !uploading && fileInputRef.current?.click()}
                >
                    {profile.avatar_url ? (
                        <img src={profile.avatar_url} alt="avatar" className="w-14 h-14 rounded-full object-cover border-2 border-blue-200" />
                    ) : (
                        <div className="w-14 h-14 rounded-full bg-blue-600 text-white flex items-center justify-center text-xl font-bold">
                            {initials}
                        </div>
                    )}
                    {tab === 'profile' && (
                        <div className="absolute -bottom-1 -right-1 bg-blue-600 text-white rounded-full p-1 shadow">
                            {uploading ? <span className="text-xs px-1">...</span> : <Camera size={12} />}
                        </div>
                    )}
                    <input
                        ref__={fileInputRef}
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleAvatarUpload}
                    />
                </div>
                <div>
                    <div className="font-bold text-base">{profile.full_name || user.email}</div>
                    {profile.full_name && <div className="text-xs text-muted-foreground">{user.email}</div>}
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-5">
                {['orders', 'profile'].map(t => (
                    <button key={t} onClick={() => setTab(t)}
                        className={`flex-1 py-2.5 rounded-lg font-semibold text-sm transition-colors ${tab === t ? 'bg-blue-600 text-white shadow' : 'bg-muted text-muted-foreground hover:bg-muted/80'
                            }`}>
                        {t === 'orders' ? 'My Orders' : 'Profile'}
                    </button>
                ))}
            </div>

            {/* Orders Tab */}
            {tab === 'orders' && (
                <div>
                    {orders.length === 0
                        ? <p className="text-muted-foreground text-center py-10">No orders yet</p>
                        : orders.map(order => <OrderCard key={order.id} order={order} onCancel={handleCancel} />)}
                </div>
            )}

            {/* Profile Tab */}
            {tab === 'profile' && (
                <div className="space-y-4">
                    <div>
                        <label className="block font-semibold text-sm mb-1.5">Full Name</label>
                        <Input value={profile.full_name} onChange={e => setProfile({ ...profile, full_name: e.target.value })} placeholder="Your name" />
                    </div>
                    <div>
                        <label className="block font-semibold text-sm mb-1.5">Email</label>
                        <Input value={user.email} disabled />
                    </div>
                    <div>
                        <label className="block font-semibold text-sm mb-1.5">Phone</label>
                        <Input value={profile.phone} onChange={e => setProfile({ ...profile, phone: e.target.value })} placeholder="Phone number" />
                    </div>
                    <div>
                        <label className="block font-semibold text-sm mb-1.5">Default Address</label>
                        <Textarea value={profile.default_address} onChange={e => setProfile({ ...profile, default_address: e.target.value })} rows={3} placeholder="Default delivery address" />
                    </div>
                    <Button onClick={handleSave} className="w-full bg-blue-600 hover:bg-blue-700 font-bold shadow">Save Changes</Button>

                    <Button variant="outline" className="w-full border-blue-300 text-blue-700 hover:bg-blue-50 font-semibold"
                        onClick={() => setShowFeedback(true)}>
                        <MessageSquare size={16} className="mr-2" /> Send Feedback
                    </Button>

                    <Button variant="outline" className="w-full text-destructive border-destructive/50 hover:bg-destructive/10"
                        onClick={() => supabase.auth.signOut()}>
                        Logout
                    </Button>
                </div>
            )}

            {/* Feedback Modal */}
            {showFeedback && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="font-bold text-lg">Send Feedback</h2>
                            <button onClick={() => setShowFeedback(false)} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
                        </div>
                        <p className="text-sm text-muted-foreground mb-4">How was your experience with TooBig Hub?</p>
                        <div className="flex gap-2 mb-4 justify-center text-2xl">
                            {[1, 2, 3, 4, 5].map(star => (
                                <button key={star} onClick={() => setFeedbackRating(star)}
                                    className={star <= feedbackRating ? 'text-yellow-400' : 'text-gray-300'}>★</button>
                            ))}
                        </div>
                        <Textarea value={feedback} onChange={e => setFeedback(e.target.value)}
                            placeholder="Write your feedback here..." rows={4} className="mb-4" />
                        <Button onClick={handleFeedbackSubmit} className="w-full bg-blue-600 hover:bg-blue-700 font-bold">Submit Feedback</Button>
                    </div>
                </div>
            )}
        </div>
    );
}
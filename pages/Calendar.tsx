
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { PostDraft, Platform } from '../types';
import { ChevronLeft, ChevronRight, Calendar as CalIcon, CheckCircle2, Loader2, Plus, RefreshCw, GripVertical } from 'lucide-react';

const Calendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [posts, setPosts] = useState<PostDraft[]>([]);
  const [googleEvents, setGoogleEvents] = useState<any[]>([]);
  const [isGCalConnected, setIsGCalConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [draggedPostId, setDraggedPostId] = useState<string | null>(null);

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    if (isGCalConnected) {
        fetchGoogleEvents();
    }
  }, [isGCalConnected]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const data = await api.getScheduledPosts();
      setPosts(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchGoogleEvents = async () => {
      const events = await api.getGoogleCalendarEvents();
      setGoogleEvents(events);
  };

  const handleConnectGCal = async () => {
      setSyncing(true);
      try {
          const success = await api.connectGoogleCalendar();
          if (success) {
              setIsGCalConnected(true);
          }
      } catch (e) {
          console.error("Failed to sync GCal", e);
      } finally {
          setSyncing(false);
      }
  };

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedPostId(id);
    e.dataTransfer.effectAllowed = 'move';
    // Make the drag ghost image cleaner if possible, but default is fine
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Necessary to allow dropping
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDropOnDay = (e: React.DragEvent, day: number) => {
    e.preventDefault();
    if (!draggedPostId) return;

    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    
    setPosts(prevPosts => {
      const updatedPosts = [...prevPosts];
      const postIndex = updatedPosts.findIndex(p => p.id === draggedPostId);
      if (postIndex === -1) return prevPosts;

      const post = updatedPosts[postIndex];
      
      // Preserve original time if strictly moving days, or set default
      const currentHours = post.scheduledDate ? post.scheduledDate.getHours() : 12;
      const currentMinutes = post.scheduledDate ? post.scheduledDate.getMinutes() : 0;
      
      newDate.setHours(currentHours, currentMinutes);
      
      // Update the post with the new date
      updatedPosts[postIndex] = { ...post, scheduledDate: newDate };
      
      // Move this post to the end of the array to reflect "latest interaction" 
      // or keep index. For better reordering UX, we keep index unless strictly reordering.
      // But if we want it to visually appear at the bottom of that day if dropped on empty space:
      // We can just return updatedPosts, logic below handles sorting or array order.
      
      return updatedPosts;
    });

    setDraggedPostId(null);
  };

  const handleDropOnPost = (e: React.DragEvent, targetPostId: string) => {
    e.stopPropagation(); // Prevent drop on day
    e.preventDefault();
    
    if (!draggedPostId || draggedPostId === targetPostId) return;

    setPosts(prevPosts => {
      const newPosts = [...prevPosts];
      const dragIndex = newPosts.findIndex(p => p.id === draggedPostId);
      if (dragIndex === -1) return prevPosts;

      const [movedItem] = newPosts.splice(dragIndex, 1);
      
      // Find target index in the modified array
      const targetIndex = newPosts.findIndex(p => p.id === targetPostId);
      if (targetIndex === -1) {
          // Fallback if target lost
          newPosts.push(movedItem);
          return newPosts;
      }
      
      const targetItem = newPosts[targetIndex];
      
      // Sync date with target item (to ensure it lands in the same day bucket)
      // We keep the time of the dragged item or adopt the target's day?
      // We must adopt the target's YEAR/MONTH/DAY to show up in that list.
      if (targetItem.scheduledDate && movedItem.scheduledDate) {
          const newDate = new Date(targetItem.scheduledDate);
          // Keep original time of dragged item to denote specific schedule, 
          // OR if "reordering" implies sequence, usually we might just update the date part.
          newDate.setHours(movedItem.scheduledDate.getHours());
          newDate.setMinutes(movedItem.scheduledDate.getMinutes());
          movedItem.scheduledDate = newDate;
      }

      // Insert at specific position
      newPosts.splice(targetIndex, 0, movedItem);
      return newPosts;
    });

    setDraggedPostId(null);
  };

  const daysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const firstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const getDayEvents = (day: number) => {
    // Filter Social Posts
    const dayPosts = posts.filter(p => {
        if (!p.scheduledDate) return false;
        const d = new Date(p.scheduledDate);
        return d.getDate() === day && d.getMonth() === currentDate.getMonth() && d.getFullYear() === currentDate.getFullYear();
    });

    // Filter Google Events
    const dayGEvents = googleEvents.filter(e => {
        const d = new Date(e.date);
        return d.getDate() === day && d.getMonth() === currentDate.getMonth() && d.getFullYear() === currentDate.getFullYear();
    });

    return { posts: dayPosts, googleEvents: dayGEvents };
  };

  const renderPlatformIcons = (content: Partial<Record<Platform, any>>) => {
      const platforms = Object.keys(content) as Platform[];
      return (
          <div className="flex -space-x-1">
              {platforms.slice(0, 3).map((p, i) => (
                  <div key={i} className="w-4 h-4 rounded-full bg-slate-700 border border-slate-800 flex items-center justify-center text-[8px] text-white font-bold" title={p}>
                      {p[0]}
                  </div>
              ))}
              {platforms.length > 3 && (
                   <div className="w-4 h-4 rounded-full bg-slate-700 border border-slate-800 flex items-center justify-center text-[8px] text-white font-bold">
                      +{platforms.length - 3}
                   </div>
              )}
          </div>
      );
  };

  const getStatusColor = (status: string) => {
      switch(status) {
          case 'published': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
          case 'scheduled': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
          default: return 'bg-slate-700/50 text-slate-400 border-slate-600';
      }
  };

  return (
    <div className="p-6 lg:p-10 max-w-full h-screen flex flex-col">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4 shrink-0">
        <div>
           <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <CalIcon className="text-indigo-400 w-8 h-8" />
            Calendar
           </h1>
           <p className="text-slate-400">Manage your content schedule. Drag and drop to reschedule.</p>
        </div>

        <div className="flex items-center gap-3">
             {/* Google Calendar Sync Button */}
             <button 
                onClick={isGCalConnected ? () => setIsGCalConnected(false) : handleConnectGCal}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border
                    ${isGCalConnected 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20' 
                        : 'bg-white text-slate-900 border-white hover:bg-slate-200 shadow-lg shadow-white/5'
                    }`}
             >
                 {syncing ? (
                     <Loader2 className="w-4 h-4 animate-spin" />
                 ) : isGCalConnected ? (
                     <CheckCircle2 className="w-4 h-4" />
                 ) : (
                     <RefreshCw className="w-4 h-4" />
                 )}
                 {syncing ? 'Connecting...' : isGCalConnected ? 'Google Calendar Synced' : 'Sync Google Calendar'}
             </button>

             <button className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl font-medium transition-colors shadow-lg shadow-indigo-900/20 flex items-center gap-2">
                 <Plus className="w-4 h-4" /> Create Post
             </button>
        </div>
      </div>

      <div className="bg-slate-800/50 border border-slate-700 rounded-2xl flex flex-col flex-1 overflow-hidden">
        {/* Calendar Header */}
        <div className="p-4 border-b border-slate-700 flex items-center justify-between bg-slate-800/80">
            <div className="flex items-center gap-4">
                <h2 className="text-xl font-bold text-white">
                    {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                </h2>
                <div className="flex items-center bg-slate-700 rounded-lg p-1">
                    <button onClick={prevMonth} className="p-1 hover:bg-slate-600 rounded text-slate-300"><ChevronLeft className="w-5 h-5" /></button>
                    <button onClick={nextMonth} className="p-1 hover:bg-slate-600 rounded text-slate-300"><ChevronRight className="w-5 h-5" /></button>
                </div>
            </div>
            
            <div className="flex gap-4 text-sm">
                <div className="flex items-center gap-2 text-slate-400">
                    <div className="w-3 h-3 rounded-full bg-emerald-500/20 border border-emerald-500/50"></div> Published
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                    <div className="w-3 h-3 rounded-full bg-blue-500/20 border border-blue-500/50"></div> Scheduled
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                    <div className="w-3 h-3 rounded-full bg-slate-700 border border-slate-600"></div> Draft
                </div>
                 {isGCalConnected && (
                    <div className="flex items-center gap-2 text-slate-400">
                        <div className="w-3 h-3 rounded-full bg-orange-500/20 border border-orange-500/50"></div> Google Event
                    </div>
                )}
            </div>
        </div>

        {/* Days Header */}
        <div className="grid grid-cols-7 border-b border-slate-700 bg-slate-900/50">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="p-3 text-center text-sm font-medium text-slate-500 uppercase tracking-wider">
                    {day}
                </div>
            ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 flex-1 auto-rows-fr bg-slate-900/30 overflow-y-auto">
            {/* Empty cells for prev month */}
            {Array.from({ length: firstDayOfMonth(currentDate) }).map((_, i) => (
                <div key={`empty-${i}`} className="bg-slate-900/20 border-r border-b border-slate-700/50 min-h-[120px]"></div>
            ))}

            {/* Days */}
            {Array.from({ length: daysInMonth(currentDate) }).map((_, i) => {
                const day = i + 1;
                const { posts: dayPosts, googleEvents: dayGEvents } = getDayEvents(day);
                const isToday = day === new Date().getDate() && currentDate.getMonth() === new Date().getMonth();

                return (
                    <div 
                        key={day} 
                        className={`border-r border-b border-slate-700/50 p-2 min-h-[120px] relative group transition-colors 
                                   ${isToday ? 'bg-indigo-900/10' : ''}
                                   hover:bg-slate-800/30`}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDropOnDay(e, day)}
                    >
                        <div className={`text-sm font-medium mb-2 ${isToday ? 'bg-indigo-600 text-white w-7 h-7 flex items-center justify-center rounded-full shadow-lg shadow-indigo-500/30' : 'text-slate-400'}`}>
                            {day}
                        </div>
                        
                        <div className="space-y-1.5">
                            {/* Google Calendar Events */}
                            {dayGEvents.map((ev: any) => (
                                <div key={ev.id} className="text-xs px-2 py-1 rounded bg-orange-500/10 border border-orange-500/20 text-orange-200 truncate flex items-center gap-1">
                                    <div className="w-1.5 h-1.5 rounded-full bg-orange-400"></div>
                                    {ev.title}
                                </div>
                            ))}

                            {/* Social Posts */}
                            {dayPosts.map((post) => (
                                <div 
                                    key={post.id} 
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, post.id)}
                                    onDrop={(e) => handleDropOnPost(e, post.id)}
                                    // Pass dropEffect explicitly inside dragOver if strict needed, but bubble up works for standard cells
                                    className={`text-xs p-2 rounded border cursor-grab active:cursor-grabbing hover:opacity-90 transition-all group/post
                                                ${getStatusColor(post.status)} 
                                                ${draggedPostId === post.id ? 'opacity-50 scale-95' : ''}`}
                                >
                                    <div className="flex items-center justify-between mb-1">
                                        <div className="font-semibold truncate flex-1">{post.topic}</div>
                                        <GripVertical className="w-3 h-3 opacity-0 group-hover/post:opacity-50 text-current" />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        {renderPlatformIcons(post.content)}
                                        <span className="opacity-70 text-[10px] uppercase">{post.scheduledDate?.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Add Button (Visible on Hover) */}
                        <button className="absolute bottom-2 right-2 w-6 h-6 rounded bg-slate-700 text-white items-center justify-center opacity-0 group-hover:opacity-100 hidden md:flex hover:bg-indigo-600 transition-all">
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>
                );
            })}
        </div>
      </div>
    </div>
  );
};

export default Calendar;

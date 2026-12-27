import { useState, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Image as ImageIcon,
  ThumbsUp,
  MessageSquare,
  Share2,
  X,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ONLINE_FANS } from '../data/demoPlayers';
import SafeImage from './SafeImage';

const FEED_TABS = [
  { id: 'all', label: 'All Posts' },
  { id: 'match', label: 'Match Talk' },
  { id: 'poll', label: 'Polls' },
  { id: 'story', label: 'Fan Stories' },
  { id: 'meme', label: 'Light Side' },
];

const QUICK_IMAGES = [
  { label: 'India Celebrating', url: '/images/india-celebrating.jpg' },
  { label: 'Fans Cheering', url: '/images/fans-cheering.jpg' },
  { label: 'Batter Action', url: '/images/action-batter.jpg' },
  { label: 'Bat & Ball', url: '/images/bat-ball-turf.jpg' },
];

const INITIAL_COMMUNITY_POSTS = [
  {
    id: 'comm-1',
    user: 'CricketLover22',
    avatar: 'CL',
    badge: 'IND',
    time: '2m ago',
    category: 'match',
    text: 'Rohit Sharma is timing the ball so cleanly tonight. Looks like a great platform for the death overs.',
    imageUrl: '/images/action-batter.jpg',
    likes: 342,
    comments: [
      { id: 'c1', user: 'Meera Nair', text: 'That pull shot off the front foot was pure class.' },
    ],
  },
  {
    id: 'comm-2',
    user: 'SportsAddict',
    avatar: 'SA',
    badge: 'Fan',
    time: '4m ago',
    category: 'match',
    text: 'This pitch looks good for chasing too. Anything under 190 could feel tight under the lights.',
    likes: 289,
    comments: [],
  },
  {
    id: 'comm-poll-1',
    user: 'Krikbuzz Desk',
    avatar: 'KB',
    badge: 'Poll',
    time: '6m ago',
    category: 'poll',
    text: 'Who finishes as Player of the Match tonight?',
    pollOptions: [
      { id: 'opt-1', label: 'Rohit Sharma / Top Order', votes: 412 },
      { id: 'opt-2', label: 'Jasprit Bumrah / Death Bowlers', votes: 338 },
      { id: 'opt-3', label: 'Travis Head / Counter-Attack', votes: 194 },
    ],
    likes: 195,
    comments: [],
  },
  {
    id: 'comm-3',
    user: 'WankhedeStand',
    avatar: 'WS',
    badge: 'Story',
    time: '11m ago',
    category: 'story',
    text: 'Atmosphere inside the stadium is unreal tonight — flags out in every stand after that six.',
    imageUrl: '/images/fans-cheering.jpg',
    likes: 271,
    comments: [],
  },
  {
    id: 'comm-4',
    user: 'YorkerNotes',
    avatar: 'YN',
    badge: 'Meme',
    time: '16m ago',
    category: 'meme',
    text: 'Bowlers when the batter charges down the track on ball one of the over.',
    imageUrl: '/images/action-bowler.jpg',
    likes: 164,
    comments: [],
  },
];

export default function ChatBox({ composerInputRef }) {
  const {
    chatMessages,
    chatError,
    sendChatMessage,
    backendMode,
    wsStatus,
    selectedMatchId,
    user,
    userPoints,
    leaderboard,
    predictionHistory,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState('all');
  const [input, setInput] = useState('');
  const [postCategory, setPostCategory] = useState('match');
  const [attachedImage, setAttachedImage] = useState('');
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [dismissedError, setDismissedError] = useState(false);
  const [posting, setPosting] = useState(false);

  const [likedIds, setLikedIds] = useState(() => new Set());
  const [extraLikes, setExtraLikes] = useState({});
  const [openCommentId, setOpenCommentId] = useState(null);
  const [commentDraft, setCommentDraft] = useState('');
  const [extraComments, setExtraComments] = useState({});
  const [pollVotes, setPollVotes] = useState({});
  const fileInputRef = useRef(null);

  const onlineFans = ONLINE_FANS.filter((f) => f.online);
  const myRankRow = leaderboard.find((r) => r.isCurrentUser || (user?.id && r.userId === user.id));

  const combinedPosts = useMemo(() => {
    const livePosts = [...chatMessages].reverse().map((m) => ({
      id: m.id,
      user: m.user || 'Fan',
      avatar: m.avatar || (m.user || 'FN').slice(0, 2).toUpperCase(),
      badge: m.tag || 'Fan',
      time: m.time || 'Just now',
      category: m.category || 'match',
      text: m.text,
      imageUrl: m.imageUrl || '',
      likes: m.isMe ? 1 : 12,
      comments: [],
    }));
    return [...livePosts, ...INITIAL_COMMUNITY_POSTS];
  }, [chatMessages]);

  const visiblePosts = useMemo(() => {
    if (activeTab === 'all') return combinedPosts;
    return combinedPosts.filter((p) => p.category === activeTab);
  }, [combinedPosts, activeTab]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || posting) return;
    setDismissedError(false);
    setPosting(true);
    const res = await sendChatMessage(input, {
      category: postCategory,
      imageUrl: attachedImage,
    });
    setPosting(false);
    if (res?.ok !== false) {
      setInput('');
      setAttachedImage('');
      setShowImagePicker(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 300 * 1024) {
      showToast('Please choose an image under 300 KB or pick a preset photo.', 'warn');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAttachedImage(reader.result);
        setShowImagePicker(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleLike = (postId) => {
    const wasLiked = likedIds.has(postId);
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (wasLiked) next.delete(postId);
      else next.add(postId);
      return next;
    });
    setExtraLikes((counts) => ({
      ...counts,
      [postId]: (counts[postId] || 0) + (wasLiked ? -1 : 1),
    }));
  };

  const submitComment = (postId) => {
    const text = commentDraft.trim();
    if (!text) return;
    setExtraComments((prev) => ({
      ...prev,
      [postId]: [
        ...(prev[postId] || []),
        { id: `reply-${Date.now()}`, user: user?.name || 'You', text },
      ],
    }));
    setCommentDraft('');
  };

  const handleShare = async (post) => {
    try {
      await navigator.clipboard?.writeText(`${post.user}: "${post.text}" — Krikbuzz Fan Zone`);
      showToast('Copied post link text.', 'success');
    } catch {
      showToast('Post ready to share.', 'info');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Main Feed Column */}
      <div className="space-y-5 lg:col-span-8">
        {/* Underline Category Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#26303b]">
          <div className="flex items-center gap-5 overflow-x-auto no-scrollbar">
            {FEED_TABS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`shrink-0 border-b-2 pb-2.5 text-sm font-medium transition ${
                  activeTab === id
                    ? 'border-[#16a34a] text-white'
                    : 'border-transparent text-[#9aa6b2] hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="pb-2.5 text-[11px] text-[#6b7785]">
            {backendMode === 'live' ? `Live · ${selectedMatchId} (${wsStatus})` : 'Community preview'}
          </span>
        </div>

        {/* Clean Composer */}
        <form onSubmit={handleSubmit} className="kb-surface rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1c242c] text-xs font-semibold text-white">
              {user?.name ? user.name.slice(0, 2).toUpperCase() : 'YO'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  ref={composerInputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Write a comment about the match..."
                  aria-label="Write a comment about the match"
                  className="h-10 flex-1 rounded-md border border-[#26303b] bg-[#101418] px-3.5 text-sm text-white placeholder-[#6b7785] outline-none focus:border-[#16a34a]"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowImagePicker((v) => !v)}
                    aria-label="Attach photo"
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-md border transition ${
                      attachedImage || showImagePicker
                        ? 'border-[#16a34a] text-[#4ade80]'
                        : 'border-[#26303b] bg-[#101418] text-[#9aa6b2] hover:text-white'
                    }`}
                  >
                    <ImageIcon className="h-4 w-4" />
                  </button>
                  <button
                    type="submit"
                    disabled={!input.trim() || posting}
                    className="inline-flex h-10 items-center justify-center rounded-md bg-[#16a34a] px-4 text-xs font-semibold text-white transition hover:bg-[#15803d] disabled:opacity-40"
                  >
                    {posting ? 'Posting…' : 'Post'}
                  </button>
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs">
                {[
                  { id: 'match', label: 'Match Talk' },
                  { id: 'story', label: 'Fan Story' },
                  { id: 'meme', label: 'Light Side' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setPostCategory(cat.id)}
                    className={
                      postCategory === cat.id
                        ? 'font-medium text-[#4ade80]'
                        : 'text-[#6b7785] hover:text-[#cbd5e1]'
                    }
                  >
                    #{cat.label}
                  </button>
                ))}
              </div>

              {showImagePicker && (
                <div className="mt-3 rounded-md border border-[#26303b] bg-[#101418] p-3">
                  <div className="flex items-center justify-between text-xs text-[#9aa6b2]">
                    <span>Pick a cricket photo or upload your own</span>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="font-medium text-[#4ade80] hover:underline"
                    >
                      Upload image
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </div>
                  <div className="mt-2.5 grid grid-cols-4 gap-2">
                    {QUICK_IMAGES.map((img) => (
                      <button
                        key={img.url}
                        type="button"
                        onClick={() => {
                          setAttachedImage(img.url);
                          setShowImagePicker(false);
                        }}
                        className="overflow-hidden rounded border border-[#26303b] hover:border-[#16a34a]"
                      >
                        <SafeImage src={img.url} alt={img.label} className="h-12 w-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {attachedImage && (
                <div className="relative mt-3 inline-block overflow-hidden rounded-md border border-[#26303b]">
                  <img src={attachedImage} alt="Attached preview" className="h-24 w-40 object-cover" />
                  <button
                    type="button"
                    onClick={() => setAttachedImage('')}
                    aria-label="Remove attached image"
                    className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {chatError && !dismissedError && (
            <div className="mt-3 flex items-center justify-between gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              <span className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
                {chatError}
              </span>
              <button
                type="button"
                onClick={() => setDismissedError(true)}
                aria-label="Dismiss notice"
                className="text-amber-300 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </form>

        {/* Natural Divider Feed */}
        <div className="divide-y divide-[#26303b]">
          {visiblePosts.map((post) => {
            const isLiked = likedIds.has(post.id);
            const likeCount = (post.likes || 0) + (extraLikes[post.id] || 0);
            const allComments = [...(post.comments || []), ...(extraComments[post.id] || [])];
            const votedOptionId = pollVotes[post.id];
            const totalVotes = post.pollOptions
              ? post.pollOptions.reduce(
                  (sum, opt) => sum + opt.votes + (votedOptionId === opt.id ? 1 : 0),
                  0
                )
              : 0;

            return (
              <article key={post.id} className="py-5 first:pt-2">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1c242c] text-xs font-semibold text-white">
                    {post.avatar}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-white">{post.user}</span>
                      <span className="text-[#6b7785]">{post.badge}</span>
                      <span className="text-[#6b7785]">· {post.time}</span>
                    </div>

                    <p className="mt-1.5 text-sm leading-relaxed text-[#e6edf3]">{post.text}</p>

                    {post.imageUrl && (
                      <div className="mt-3 max-w-md overflow-hidden rounded-lg bg-[#161c22]">
                        <SafeImage
                          src={post.imageUrl}
                          alt={post.text}
                          className="aspect-[16/10] w-full object-cover"
                        />
                      </div>
                    )}

                    {post.pollOptions && (
                      <div className="mt-3 max-w-lg space-y-2">
                        {post.pollOptions.map((opt) => {
                          const votes = opt.votes + (votedOptionId === opt.id ? 1 : 0);
                          const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
                          const isSelected = votedOptionId === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                setPollVotes((prev) => ({ ...prev, [post.id]: opt.id }))
                              }
                              className={`relative w-full overflow-hidden rounded-md border px-3.5 py-2 text-left text-xs transition ${
                                isSelected
                                  ? 'border-[#16a34a] bg-[#16a34a]/10 text-white'
                                  : 'border-[#26303b] bg-[#161c22] text-[#cbd5e1] hover:border-[#3d4b5c]'
                              }`}
                            >
                              {votedOptionId && (
                                <span
                                  aria-hidden="true"
                                  className="absolute inset-y-0 left-0 bg-[#16a34a]/20"
                                  style={{ width: `${pct}%` }}
                                />
                              )}
                              <span className="relative flex items-center justify-between gap-2 font-medium">
                                <span>{opt.label}</span>
                                {votedOptionId && (
                                  <span className="font-semibold text-[#4ade80] tabular-nums">
                                    {pct}%
                                  </span>
                                )}
                              </span>
                            </button>
                          );
                        })}
                        <p className="text-[11px] text-[#6b7785] tabular-nums">
                          {totalVotes.toLocaleString()} votes
                          {votedOptionId ? ' · Vote saved' : ''}
                        </p>
                      </div>
                    )}

                    <div className="mt-3 flex items-center gap-5 text-xs text-[#6b7785]">
                      <button
                        type="button"
                        onClick={() => toggleLike(post.id)}
                        className={`inline-flex items-center gap-1.5 transition ${
                          isLiked ? 'font-medium text-[#4ade80]' : 'hover:text-white'
                        }`}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                        <span className="tabular-nums">{likeCount}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenCommentId((curr) => (curr === post.id ? null : post.id))
                        }
                        className="inline-flex items-center gap-1.5 transition hover:text-white"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span className="tabular-nums">{allComments.length}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShare(post)}
                        className="inline-flex items-center gap-1.5 transition hover:text-white"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        <span>Share</span>
                      </button>
                    </div>

                    {openCommentId === post.id && (
                      <div className="mt-3 space-y-2 border-l-2 border-[#26303b] pl-3.5">
                        {allComments.map((c) => (
                          <p key={c.id} className="text-xs text-[#cbd5e1]">
                            <span className="font-semibold text-white">{c.user}</span> {c.text}
                          </p>
                        ))}
                        <div className="flex gap-2 pt-1">
                          <input
                            type="text"
                            value={commentDraft}
                            onChange={(e) => setCommentDraft(e.target.value)}
                            placeholder="Write a reply..."
                            className="h-8 flex-1 rounded-md border border-[#26303b] bg-[#161c22] px-2.5 text-xs text-white placeholder-[#6b7785] outline-none focus:border-[#16a34a]"
                          />
                          <button
                            type="button"
                            onClick={() => submitComment(post.id)}
                            className="rounded-md bg-[#1c242c] px-3 text-xs font-medium text-white hover:bg-[#26303b]"
                          >
                            Reply
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Right Sidebar: Active Fans & Standing */}
      <aside className="space-y-6 lg:col-span-4">
        <div className="border-b border-[#26303b] pb-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[#9aa6b2]">
              Active Fans
            </h2>
            <span className="text-xs text-[#4ade80]">{onlineFans.length} online</span>
          </div>
          <ul className="divide-y divide-[#26303b]">
            {ONLINE_FANS.map((fan) => (
              <li key={fan.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="relative">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1c242c] text-[11px] font-semibold text-white">
                      {fan.avatar}
                    </span>
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#101418] ${
                        fan.online ? 'bg-[#16a34a]' : 'bg-[#4b5563]'
                      }`}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-white">{fan.name}</p>
                    <p className="text-[11px] text-[#6b7785]">
                      {fan.online ? 'Watching live' : 'Away'}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-[#9aa6b2]">{fan.tag || fan.team}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[#9aa6b2]">
            Your Standing
          </h2>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-white">
            {userPoints.toLocaleString()}{' '}
            <span className="text-sm font-normal text-[#9aa6b2]">pts</span>
          </p>
          <p className="mt-1 text-xs text-[#6b7785]">
            {myRankRow ? `Ranked #${myRankRow.rank} · ` : ''}
            {predictionHistory.length} prediction{predictionHistory.length === 1 ? '' : 's'} logged
          </p>
          <div className="mt-3 flex gap-4 text-xs font-medium">
            <Link to="/predictions" className="text-[#4ade80] hover:underline">
              Predict next over
            </Link>
            <Link to="/leaderboard" className="text-[#9aa6b2] hover:text-white">
              Leaderboard
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}

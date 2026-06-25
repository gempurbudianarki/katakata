import React, { useState, useEffect } from 'react';
import CuteMailbox3D from './CuteMailbox3D';
import { Search, Send, X, MessageCircle, AlertCircle, Heart, CheckCircle2 } from 'lucide-react';

export default function AppLayout() {
    // Search & Pagination states
    const [searchQuery, setSearchQuery] = useState('');
    const [lastSearchedName, setLastSearchedName] = useState('');
    const [messages, setMessages] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [totalMessages, setTotalMessages] = useState(0);
    
    // UI flow states: 'welcome' | 'wake' | 'idle' | 'searching' | 'found' | 'empty' | 'success'
    const [appState, setAppState] = useState('welcome');
    const [loading, setLoading] = useState(false);
    
    // Active message index (if an envelope is clicked)
    const [selectedMsgIndex, setSelectedMsgIndex] = useState(null);
    const [showWriteForm, setShowWriteForm] = useState(false);
    
    // Write message form states
    const [formRecipient, setFormRecipient] = useState('');
    const [formContent, setFormContent] = useState('');
    const [formErrors, setFormErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    // RPG Typewriter states
    const [typedContent, setTypedContent] = useState('');
    const [isTypingComplete, setIsTypingComplete] = useState(false);

    // Trigger reset for Three.js scene
    const [triggerReset, setTriggerReset] = useState(0);

    const handleOpenMailbox = () => {
        setAppState('wake');
        setTimeout(() => {
            setAppState('idle');
        }, 1800);
    };

    // Typewriter effect hook for selected messages
    useEffect(() => {
        if (selectedMsgIndex !== null && messages[selectedMsgIndex]) {
            const fullText = messages[selectedMsgIndex].content;
            setTypedContent('');
            setIsTypingComplete(false);
            
            let charIndex = 0;
            const timer = setInterval(() => {
                setTypedContent((prev) => prev + fullText.charAt(charIndex));
                charIndex++;
                if (charIndex >= fullText.length) {
                    clearInterval(timer);
                    setIsTypingComplete(true);
                }
            }, 20); // 20ms typewriter interval for rapid, satisfying RPG speed
            
            return () => clearInterval(timer);
        } else {
            setTypedContent('');
            setIsTypingComplete(false);
        }
    }, [selectedMsgIndex, messages, currentPage]);

    // Fetch messages from paginated API endpoint
    const fetchMessages = async (name, pageNum) => {
        setLoading(true);
        setAppState('searching');
        setFormErrors({});
        setSelectedMsgIndex(null);
        setShowWriteForm(false);
        setLastSearchedName(name);
        setCurrentPage(pageNum);

        try {
            const response = await fetch(`/api/messages/search?name=${encodeURIComponent(name)}&page=${pageNum}`);
            if (response.ok) {
                const data = await response.json();
                const totalCount = parseInt(response.headers.get('X-Total-Count') || '0', 10);
                const hasMoreVal = response.headers.get('X-Has-More') === 'true';
                
                setMessages(data);
                setHasMore(hasMoreVal);
                setTotalMessages(totalCount);
                
                if (data.length > 0) {
                    setAppState('found');
                } else {
                    setAppState('empty');
                    setFormRecipient(name);
                }
            } else {
                setAppState('idle');
                alert('Terjadi kesalahan saat mencari pesan.');
            }
        } catch (err) {
            setAppState('idle');
            alert('Koneksi internet bermasalah.');
        } finally {
            setLoading(false);
        }
    };

    // Handle initial search submit
    const handleSearchSubmit = (e) => {
        if (e) e.preventDefault();
        const trimmedName = searchQuery.trim();
        if (!trimmedName) return;
        fetchMessages(trimmedName, 1);
    };

    // Handle Next and Previous page
    const handleNextPage = () => {
        if (hasMore) {
            fetchMessages(lastSearchedName, currentPage + 1);
        }
    };

    const handlePrevPage = () => {
        if (currentPage > 1) {
            fetchMessages(lastSearchedName, currentPage - 1);
        }
    };

    // Handle posting a new message
    const handleWriteSubmit = async (e) => {
        e.preventDefault();
        setFormErrors({});
        setIsSubmitting(true);

        try {
            const response = await fetch('/api/messages/store', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    target_name: formRecipient.trim(),
                    content: formContent.trim()
                })
            });

            const result = await response.json();

            if (response.ok && result.status === 'success') {
                setAppState('success');
                setFormContent('');
                setFormRecipient('');
                setShowWriteForm(false);
                setSearchQuery('');
                
                // Reset to idle/search state after 4 seconds
                setTimeout(() => {
                    setAppState('idle');
                    setTriggerReset(prev => prev + 1);
                }, 4000);
            } else {
                if (result.errors) {
                    setFormErrors(result.errors);
                } else {
                    setFormErrors({ general: ['Terjadi kesalahan keamanan atau input kosong.'] });
                }
            }
        } catch (err) {
            setFormErrors({ general: ['Koneksi ke backend gagal. Coba lagi.'] });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Direct user to message form
    const triggerNewMessageForm = (prefill = '') => {
        setFormErrors({});
        setFormRecipient(prefill);
        setFormContent('');
        setShowWriteForm(true);
        setSelectedMsgIndex(null);
    };

    return (
        <div className={`min-h-screen bg-gradient-to-b from-[#FDF4FF] to-[#F3E8FF] flex flex-col items-center transition-all duration-1000 ease-in-out relative ${
            appState === 'welcome' 
                ? 'h-screen max-h-screen justify-center overflow-hidden p-0 md:p-0' 
                : 'p-4 md:p-6 overflow-x-hidden'
        }`}>
            {/* Header Title */}
            {appState !== 'welcome' && (
                <header className="w-full max-w-4xl flex justify-between items-center py-4 mb-6 z-10 animate-fade-in">
                    <div className="flex items-center gap-3 cursor-pointer select-none" onClick={() => {
                        setAppState('welcome');
                        setSearchQuery('');
                        setSelectedMsgIndex(null);
                        setShowWriteForm(false);
                        setTriggerReset(prev => prev + 1);
                    }}>
                        <div className="w-12 h-12 bg-primary neo-box rounded-xl flex items-center justify-center text-white text-2xl font-bold">
                            📬
                        </div>
                        <div>
                            <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-tight text-text-primary leading-none">
                                Katakata 📬✨
                            </h1>
                            <p className="text-xs text-purple-600 font-bold mt-1">Kotak Surat Gemas & Rahasia Si Gemoy</p>
                        </div>
                    </div>
                    
                    {appState !== 'welcome' && appState !== 'wake' && (
                        <button 
                            onClick={() => triggerNewMessageForm('')}
                            className="neo-btn bg-cta text-white font-heading font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm md:text-base hover:bg-orange-600 cursor-pointer animate-fade-in"
                        >
                            <Send className="w-4 h-4" />
                            Kirim Pesan
                        </button>
                    )}
                </header>
            )}

            {/* Main Interactive Screen */}
            <main className={`w-full z-10 relative transition-all duration-1000 ease-in-out ${
                appState === 'welcome' 
                    ? 'h-screen w-screen absolute inset-0 flex items-center justify-center overflow-hidden' 
                    : 'max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center flex-1'
            }`}>
                
                {/* Left Column (Canvas container) wrapper */}
                <div className={`transition-all duration-1000 ease-in-out w-full ${
                    appState === 'welcome' 
                        ? 'absolute inset-0 z-0 h-full' 
                        : 'lg:col-span-7 h-[300px] sm:h-[380px] lg:h-[450px] relative'
                }`}>
                    
                    {/* 3D Animation Arena */}
                    <div className={`bg-white relative bg-[radial-gradient(#e879f9_1px,transparent_1px)] [background-size:16px_16px] w-full h-full transition-all duration-1000 ease-in-out ${
                        appState === 'welcome'
                            ? 'border-0 rounded-none shadow-none p-0'
                            : 'neo-box rounded-3xl p-4 flex flex-col justify-between'
                    }`}>
                        {appState !== 'welcome' && (
                            <div className="absolute top-4 left-4 bg-purple-100 text-purple-800 text-xs px-3 py-1.5 rounded-full font-bold border-2 border-purple-200 z-20 shadow-sm select-none">
                                {appState === 'wake' && '⏰ Hoaamm! Kotak pos terbangun!'}
                                {appState === 'idle' && '✉️ Arahkan kursor ke Kotak Pos!'}
                                {appState === 'searching' && '🔍 Sedang mencari pesan...'}
                                {appState === 'found' && (selectedMsgIndex !== null ? '📖 Membuka surat di depan layar...' : `🎉 Halaman ${currentPage} - Ada ${totalMessages} surat untuk ${lastSearchedName}!`)}
                                {appState === 'empty' && '😿 Yah... kosong!'}
                                {appState === 'success' && '🌟 Surat terkirim dengan sukses!'}
                            </div>
                        )}

                        <div className="flex-1 w-full h-full flex items-center justify-center">
                            <CuteMailbox3D 
                                state={appState} 
                                messages={messages} 
                                onSelectMessage={(idx) => setSelectedMsgIndex(idx)}
                                selectedMessageIndex={selectedMsgIndex}
                                hasMore={hasMore}
                                triggerReset={triggerReset}
                            />
                        </div>
                        
                        {/* Cute interactive indicator */}
                        {appState !== 'welcome' && (
                            <div className="w-full text-center text-xs text-purple-500 font-bold mb-1 select-none z-20">
                                {selectedMsgIndex !== null ? '💡 Klik tombol Tutup Surat di kanan untuk melepas surat!' : (appState === 'found' ? '💡 Klik surat melayang untuk membaca pesan!' : 'Sentuh atau gerakkan kursor untuk berinteraksi dengan dunia 3D')}
                            </div>
                        )}
                    </div>
                </div>

                {/* Welcome Dialogue Card */}
                {appState === 'welcome' && (
                    <div className="absolute z-10 max-w-md w-full mx-4 bg-white/85 backdrop-blur-md border-4 border-text-primary neo-box rounded-3xl p-8 flex flex-col items-center text-center gap-4 shadow-2xl animate-scale-up">
                        <span className="bg-primary/10 text-primary border-2 border-primary/20 text-xs px-3.5 py-1.5 rounded-full font-bold uppercase tracking-wider select-none animate-pulse">
                            📬 Pojok Surat Rahasia Gemas
                        </span>
                        <h2 className="font-heading text-3xl font-extrabold tracking-tight text-text-primary leading-tight">
                            Katakata 📬✨
                        </h2>
                        <p className="text-sm text-purple-700 font-bold max-w-sm leading-relaxed">
                            Kirim pesan manis, doa lucu, atau kata-kata random untuk si dia secara rahasia! Bangunkan kotak pos untuk memulai 🌟
                        </p>
                        
                        <button
                            onClick={handleOpenMailbox}
                            className="w-full sm:w-auto neo-btn bg-cta hover:bg-orange-600 text-white font-heading font-extrabold px-8 py-3.5 rounded-2xl flex items-center justify-center gap-3 text-lg cursor-pointer transform active:scale-95 hover:scale-102 transition-all shadow-md animate-bounce"
                        >
                            Bangunkan Kotak Pos ⏰💌
                        </button>
                    </div>
                )}

                {/* Right Column: Interaction Interfaces */}
                <div className={`flex flex-col gap-6 justify-center transition-all duration-1000 ease-in-out ${
                    appState === 'welcome'
                        ? 'lg:col-span-5 opacity-0 max-h-0 lg:max-h-none overflow-hidden pointer-events-none scale-95'
                        : 'lg:col-span-5 opacity-100 max-h-[1000px] lg:max-h-none scale-100'
                }`}>
                    
                    {/* State: Idle / Search Entry */}
                    {(appState === 'idle' || appState === 'wake') && (
                        <div className="bg-white neo-box rounded-3xl p-6 flex flex-col gap-5">
                            <h2 className="font-heading text-2xl font-bold leading-tight">
                                Ada pesan rahasia buat kamu? 🤔
                            </h2>
                            <p className="text-sm text-gray-600 leading-relaxed font-medium">
                                Masukkan namamu (atau nama temanmu) untuk mencari surat-surat lucu, ucapan selamat, atau sekadar kata-kata random dari pengirim misterius!
                            </p>

                            <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3">
                                <div className="relative">
                                    <input 
                                        type="text" 
                                        placeholder="Ketik nama, cth: Budi" 
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full border-4 border-text-primary px-4 py-3 pr-12 rounded-2xl font-heading text-lg focus:outline-none focus:ring-4 focus:ring-primary/20 bg-purple-50/50 text-text-primary"
                                    />
                                    <button 
                                        type="submit" 
                                        className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-primary border-2 border-text-primary rounded-xl flex items-center justify-center text-white cursor-pointer hover:bg-purple-600 active:scale-95 transition-transform"
                                    >
                                        <Search className="w-5 h-5" />
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* State: Searching / Loading */}
                    {appState === 'searching' && (
                        <div className="bg-white neo-box rounded-3xl p-8 flex flex-col items-center justify-center gap-4 text-center">
                            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                            <h3 className="font-heading text-xl font-bold">Membuka Kotak Surat...</h3>
                            <p className="text-sm text-gray-500 font-medium">Mencari pesan yang tertinggal di basis data</p>
                        </div>
                    )}

                    {/* State: Found Messages list */}
                    {appState === 'found' && (
                        <div className="bg-white neo-box rounded-3xl p-6 flex flex-col gap-4 max-h-[380px] sm:max-h-[420px] overflow-y-auto">
                            <div className="flex justify-between items-center border-b-4 border-text-primary pb-3 sticky top-0 bg-white z-10">
                                <h3 className="font-heading text-xl font-bold flex items-center gap-2">
                                    <MessageCircle className="w-5 h-5 text-primary" />
                                    Untuk {lastSearchedName}
                                </h3>
                                <span className="bg-purple-100 text-purple-700 font-bold px-3 py-1 rounded-full text-xs border border-purple-300">
                                    {totalMessages} Pesan
                                </span>
                            </div>

                            <div className="flex flex-col gap-4 pb-2">
                                {messages.map((msg, index) => {
                                    const styles = [
                                        { card: 'bg-[#FFF5F5] hover:bg-[#FFE5E5] border-pink-400', tape: 'washi-tape-pink' },
                                        { card: 'bg-[#EFF6FF] hover:bg-[#DBEAFE] border-blue-400', tape: 'washi-tape-blue' },
                                        { card: 'bg-[#FEFCE8] hover:bg-[#FEF9C3] border-yellow-400', tape: 'washi-tape-yellow' },
                                        { card: 'bg-[#F0FDF4] hover:bg-[#DCFCE7] border-green-400', tape: 'washi-tape-green' },
                                        { card: 'bg-[#FFF7ED] hover:bg-[#FFEDD5] border-orange-400', tape: 'washi-tape-orange' }
                                    ];
                                    const activeStyle = styles[index % styles.length];
                                    
                                    const rotations = ['rotate-1', '-rotate-1', 'rotate-[1.5deg]', '-rotate-[1.5deg]', 'rotate-0'];
                                    const rotClass = rotations[index % rotations.length];

                                    const isSelected = selectedMsgIndex === index;

                                    return (
                                        <div 
                                            key={msg.id || index}
                                            onClick={() => setSelectedMsgIndex(index)}
                                            className={`relative p-5 border-3 border-text-primary ${activeStyle.card} ${rotClass} rounded-2xl cursor-pointer transition-all duration-200 flex flex-col gap-1 active:translate-y-0.5 shadow-sm hover:shadow-md mt-3 ${isSelected ? 'ring-4 ring-primary' : ''}`}
                                        >
                                            <div className={`absolute -top-3.5 left-1/2 -translate-x-1/2 w-16 h-5 border-2 border-dashed border-black/10 shadow-sm pointer-events-none rounded-sm ${activeStyle.tape}`} />
                                            
                                            <div className="flex justify-between items-center mt-1 select-none">
                                                <span className="font-heading text-xs font-bold text-text-primary">Surat #{((currentPage - 1) * 12) + index + 1} 💌</span>
                                                <span className="text-[10px] text-gray-500 font-bold">
                                                    {new Date(msg.created_at).toLocaleDateString('id-ID', {day: 'numeric', month: 'short'})}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-700 line-clamp-2 italic font-medium leading-relaxed">
                                                "{msg.content}"
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Cute Game-like Pagination Controls */}
                            {(currentPage > 1 || hasMore) && (
                                <div className="flex justify-between items-center gap-3 mt-1 border-t-3 border-dashed border-purple-200 pt-3">
                                    <button
                                        disabled={currentPage === 1}
                                        onClick={handlePrevPage}
                                        className="neo-btn bg-[#FFEDD5] disabled:opacity-50 text-text-primary px-3 py-1.5 rounded-xl text-xs font-bold font-heading cursor-pointer hover:bg-orange-100 flex items-center justify-center gap-1 active:translate-y-0.5"
                                    >
                                        ⬅️ Sebelumnya
                                    </button>
                                    <span className="text-xs font-bold text-purple-700 select-none">Hal. {currentPage}</span>
                                    <button
                                        disabled={!hasMore}
                                        onClick={handleNextPage}
                                        className="neo-btn bg-[#FFEDD5] disabled:opacity-50 text-text-primary px-3 py-1.5 rounded-xl text-xs font-bold font-heading cursor-pointer hover:bg-orange-100 flex items-center justify-center gap-1 active:translate-y-0.5"
                                    >
                                        Berikutnya ➡️
                                    </button>
                                </div>
                            )}

                            <div className="flex gap-3 mt-2 border-t-3 border-dashed border-purple-200 pt-3">
                                <button 
                                    onClick={() => {
                                        setAppState('idle');
                                        setSearchQuery('');
                                        setSelectedMsgIndex(null);
                                        setTriggerReset(prev => prev + 1);
                                    }}
                                    className="flex-1 neo-btn bg-gray-200 text-gray-800 font-heading font-bold py-2 rounded-xl text-center text-sm cursor-pointer"
                                >
                                    Cari Nama Lain
                                </button>
                                <button 
                                    onClick={() => triggerNewMessageForm(lastSearchedName)}
                                    className="flex-1 neo-btn bg-cta text-white font-heading font-bold py-2 rounded-xl text-center text-sm cursor-pointer"
                                >
                                    Tambah Pesan
                                </button>
                            </div>
                        </div>
                    )}

                    {/* State: Empty / No messages found */}
                    {appState === 'empty' && !showWriteForm && (
                        <div className="bg-white neo-box rounded-3xl p-6 flex flex-col gap-4 border-t-yellow-400">
                            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center border-2 border-yellow-300">
                                <AlertCircle className="w-6 h-6 text-yellow-600" />
                            </div>
                            <h3 className="font-heading text-xl font-bold leading-tight">
                                Yah, kosong nih {lastSearchedName}. 😿
                            </h3>
                            <p className="text-sm text-gray-600 leading-relaxed font-medium">
                                Belum ada orang yang mengirim kata-kata untuk nama ini. Yok, jadi orang pertama yang ngisi kotak pos buat {lastSearchedName}!
                            </p>

                            <div className="flex flex-col sm:flex-row gap-3 mt-2">
                                <button 
                                    onClick={() => triggerNewMessageForm(lastSearchedName)}
                                    className="flex-1 neo-btn bg-cta text-white font-heading font-bold py-3 rounded-2xl text-center text-sm cursor-pointer"
                                >
                                    ✍️ Tulis Pesan untuk {lastSearchedName}
                                </button>
                                <button 
                                    onClick={() => {
                                        setAppState('idle');
                                        setSearchQuery('');
                                        setTriggerReset(prev => prev + 1);
                                    }}
                                    className="neo-btn bg-gray-200 text-gray-800 font-heading font-bold px-4 py-3 rounded-2xl text-center text-sm cursor-pointer"
                                >
                                    Cari Nama Lain
                                </button>
                            </div>
                        </div>
                    )}

                    {/* State: Success Submit */}
                    {appState === 'success' && (
                        <div className="bg-white neo-box rounded-3xl p-8 flex flex-col items-center justify-center gap-4 text-center border-emerald-400">
                            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center border-4 border-emerald-400 animate-bounce">
                                <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                            </div>
                            <h3 className="font-heading text-2xl font-bold text-emerald-700">Wuuush! Terkirim!</h3>
                            <p className="text-sm text-gray-600 max-w-xs font-medium">
                                Pesanmu sedang melayang ke dalam kotak surat. Siap dibaca oleh {lastSearchedName} kapan saja!
                            </p>
                        </div>
                    )}

                    {/* Show New Message write form (if toggled) */}
                    {showWriteForm && (
                        <div className="bg-white neo-box rounded-3xl p-6 flex flex-col gap-4">
                            <div className="flex justify-between items-center border-b-3 border-text-primary pb-2">
                                <h3 className="font-heading text-lg font-bold flex items-center gap-2">
                                    <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                                    Tulis Pesan Baru
                                </h3>
                                <button 
                                    onClick={() => {
                                        setShowWriteForm(false);
                                        if (messages.length > 0) setAppState('found');
                                        else if (lastSearchedName) setAppState('empty');
                                        else setAppState('idle');
                                    }}
                                    className="p-1 hover:bg-gray-100 rounded-lg cursor-pointer border-2 border-transparent hover:border-text-primary"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <form onSubmit={handleWriteSubmit} className="flex flex-col gap-4">
                                <div className="flex flex-col gap-1.5">
                                    <label className="font-heading text-sm font-bold text-gray-700">Nama Penerima</label>
                                    <input 
                                        type="text" 
                                        required
                                        placeholder="Contoh: Budi, Susi, Ibu" 
                                        value={formRecipient}
                                        onChange={(e) => setFormRecipient(e.target.value)}
                                        className="border-3 border-text-primary px-3 py-2 rounded-xl font-heading text-sm bg-purple-50/20 focus:outline-none text-text-primary"
                                    />
                                    {formErrors.target_name && (
                                        <span className="text-xs text-red-600 font-semibold">{formErrors.target_name[0]}</span>
                                    )}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="font-heading text-sm font-bold text-gray-700">Isi Pesan</label>
                                    <textarea 
                                        required
                                        rows="4"
                                        maxLength="1000"
                                        placeholder="Ketik kata-kata seru, lucu, penyemangat, atau doa rahasia di sini..." 
                                        value={formContent}
                                        onChange={(e) => setFormContent(e.target.value)}
                                        className="border-3 border-text-primary px-3 py-2 rounded-xl text-sm bg-purple-50/20 focus:outline-none resize-none font-medium text-text-primary"
                                    />
                                    <div className="flex justify-between items-center">
                                        {formErrors.content ? (
                                            <span className="text-xs text-red-600 font-semibold">{formErrors.content[0]}</span>
                                        ) : (
                                            <span className="text-[10px] text-gray-500 font-semibold">Hindari tag HTML atau script.</span>
                                        )}
                                        <span className="text-[10px] text-gray-500 font-bold">{formContent.length}/1000</span>
                                    </div>
                                </div>

                                {formErrors.general && (
                                    <div className="bg-red-50 text-red-700 p-2.5 rounded-lg border border-red-300 text-xs font-semibold">
                                        {formErrors.general[0]}
                                    </div>
                                )}

                                <button 
                                    type="submit" 
                                    disabled={isSubmitting}
                                    className="neo-btn bg-cta text-white font-heading font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 hover:bg-orange-600 cursor-pointer disabled:opacity-50"
                                >
                                    {isSubmitting ? 'Mengirim...' : 'Kirim Sekarang 🚀'}
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </main>

            {/* Immersive RPG Game-Dialogue Box (Replaces dark cover modal, overlays at the bottom of the screen) */}
            {selectedMsgIndex !== null && messages[selectedMsgIndex] && (
                <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-black/50 via-black/25 to-transparent p-4 flex flex-col items-center justify-end z-50 animate-fade-in pointer-events-none min-h-[40vh]">
                    <div className="bg-white neo-box max-w-2xl w-full rounded-2xl p-5 md:p-6 flex flex-col gap-3 pointer-events-auto relative shadow-2xl animate-scale-up border-4 border-text-primary">
                        <button 
                            onClick={() => setSelectedMsgIndex(null)}
                            className="absolute -top-3 -right-3 w-10 h-10 bg-red-400 hover:bg-red-500 text-white rounded-full flex items-center justify-center cursor-pointer border-3 border-text-primary transition-transform duration-100 hover:scale-105 active:translate-y-0.5 shadow-md"
                        >
                            <X className="w-5 h-5 stroke-[3px]" />
                        </button>

                        <div className="flex items-center gap-2 text-xs font-bold text-primary select-none">
                            <span>💌 Membaca Surat Untuk {lastSearchedName}</span>
                            <span>•</span>
                            <span>Surat #{((currentPage - 1) * 12) + selectedMsgIndex + 1}</span>
                        </div>

                        {/* Interactive Letter Content with RPG Typewriter effect */}
                        <div className="border-y-4 border-dashed border-purple-200 py-6 my-1 bg-gradient-to-tr from-[#FFF5FF] to-white px-4 rounded-xl relative overflow-hidden select-text">
                            {/* Cute background stamp */}
                            <div className="absolute top-2 right-3 w-10 h-10 border-2 border-dashed border-purple-300 rounded-lg flex items-center justify-center text-lg select-none opacity-60 rotate-[12deg]">
                                🌸
                            </div>
                            <p className="text-base md:text-lg text-text-primary italic leading-relaxed text-center font-heading font-medium tracking-wide min-h-[2.5rem] relative">
                                "{typedContent}"
                                {isTypingComplete && (
                                    <span className="inline-block ml-2 text-red-500 animate-bounce font-sans font-extrabold select-none">▼</span>
                                )}
                            </p>
                        </div>

                        <div className="flex justify-between items-center text-xs text-gray-500 font-bold select-none">
                            <span>🕵️ Pengirim Misterius</span>
                            <span className="flex items-center gap-1.5">
                                📅 {new Date(messages[selectedMsgIndex].created_at).toLocaleDateString('id-ID', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric'
                                })}
                            </span>
                        </div>

                        <div className="flex justify-center mt-2 select-none">
                            <button 
                                onClick={() => setSelectedMsgIndex(null)}
                                className="neo-btn bg-primary text-white font-heading font-bold px-8 py-2 rounded-xl text-center cursor-pointer transition-transform active:translate-y-0.5 flex items-center gap-2 text-sm"
                            >
                                Tutup Surat 💕
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Simple footer */}
            {appState !== 'welcome' && (
                <footer className="w-full max-w-4xl text-center py-6 mt-8 border-t-3 border-dashed border-purple-300/40 text-xs text-purple-600/80 font-bold select-none z-10">
                    Katakata 📬✨ 2026 • Pojok Surat Gemoy Misterius
                </footer>
            )}
        </div>
    );
}

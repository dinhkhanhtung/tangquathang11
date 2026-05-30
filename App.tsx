import React, { useState, useEffect, useRef } from 'react';
import { 
  Gift, 
  Send, 
  AlertTriangle, 
  CheckCircle2, 
  Sparkles, 
  MapPin, 
  Phone, 
  Globe, 
  AlignLeft, 
  Mail,
  XCircle,
  ChevronRight,
  ChevronLeft,
  ExternalLink,
  ShieldCheck,
  Share2,
  ArrowRight,
  Layout,
  ShoppingCart,
  Rocket,
  Check,
  AlertCircle,
  Copy
} from 'lucide-react';
import { WebType, FormData } from './types';
import { FAKE_CURRENT_REGISTRATIONS, TOTAL_GIVEAWAY_SLOTS, MAX_REGISTRATIONS, ADMIN_ZALO_PHONE } from './constants';
import { submitToNotion } from './services/notionService';
import { CountdownTimer } from './components/CountdownTimer';
import { ProgressBar } from './components/ProgressBar';
import { RecentPopup } from './components/RecentPopup';

function App() {
  const [formData, setFormData] = useState<FormData>({
    webType: WebType.LANDING,
    webName: '',
    description: '',
    address: '',
    phone: '',
    email: ''
  });

  // Honeypot field for bots (hidden from real users)
  const [botField, setBotField] = useState('');

  // State
  const [hasStarted, setHasStarted] = useState(false); // New state for Welcome Screen
  const [currentStep, setCurrentStep] = useState(0);
  const totalSteps = 5;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isCampaignEnded, setIsCampaignEnded] = useState(false);
  const [copied, setCopied] = useState(false); // State for copy message status
  
  // Validation State
  const [error, setError] = useState<string>('');

  // Scarcity Logic
  const [totalSubmissions, setTotalSubmissions] = useState(FAKE_CURRENT_REGISTRATIONS);

  // Focus ref for inputs
  const inputRef = useRef<any>(null);

  useEffect(() => {
    // Auto-focus input when step changes
    if (hasStarted && inputRef.current) {
        setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [currentStep, hasStarted]);

  useEffect(() => {
    // Logic: "Người dùng vào lần nào cũng báo là đã 4 bạn đăng ký thành công."
    setTotalSubmissions(FAKE_CURRENT_REGISTRATIONS);
    
    // Check local storage for the "real" count to enforce the 30 limit
    const realCount = parseInt(localStorage.getItem('total_registrations') || '0');
    if (realCount >= MAX_REGISTRATIONS) {
        setIsCampaignEnded(true);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (error) setError('');
  };

  const validateStep = (step: number): boolean => {
    setError(''); // Reset error

    switch (step) {
      case 0: // Web Type
        return true; 
      
      case 1: // Web Name
        if (formData.webName.trim().length < 4) {
          setError('Tên website quá ngắn. Vui lòng nhập ít nhất 4 ký tự.');
          return false;
        }
        return true;

      case 2: // Description
        if (formData.description.trim().length < 15) {
          setError('Vui lòng mô tả chi tiết hơn một chút (tối thiểu 15 ký tự).');
          return false;
        }
        return true;

      case 3: // Contact (Phone & Email)
        const phoneRegex = /^(03|05|07|08|09)\d{8}$/;
        if (!formData.phone.trim()) {
            setError('Vui lòng nhập số điện thoại.');
            return false;
        }
        if (!phoneRegex.test(formData.phone.trim())) {
            setError('Số điện thoại không hợp lệ. Vui lòng nhập đúng SĐT Việt Nam (10 số).');
            return false;
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formData.email.trim()) {
            setError('Vui lòng nhập địa chỉ Email.');
            return false;
        }
        if (!emailRegex.test(formData.email.trim())) {
            setError('Địa chỉ Email không đúng định dạng.');
            return false;
        }
        return true;

      case 4: // Address
        if (formData.address.trim().length < 10) {
            setError('Vui lòng nhập địa chỉ cụ thể hơn (tối thiểu 10 ký tự).');
            return false;
        }
        return true;

      default:
        return false;
    }
  };

  const handleNext = () => {
    if (formData.webType === WebType.ECOMMERCE && currentStep === 0) {
        return;
    }

    if (validateStep(currentStep)) {
        if (currentStep < totalSteps - 1) {
            setCurrentStep(prev => prev + 1);
        } else {
            // Trigger confirmation on last step
            setShowConfirmation(true);
        }
    } else {
        // Shake animation
        const input = document.getElementById(`step-input-${currentStep}`);
        input?.classList.add('animate-shake');
        setTimeout(() => input?.classList.remove('animate-shake'), 500);
    }
  };

  const handleBack = () => {
    setError('');
    if (currentStep > 0) {
        setCurrentStep(prev => prev - 1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleNext();
    }
  };

  const handleFinalSubmit = async () => {
    // BOT TRAP CHECK
    if (botField !== '') {
        console.log("Bot detected. Submission blocked.");
        // Fake success for bots
        setIsSuccess(true); 
        return;
    }

    setShowConfirmation(false);
    setIsSubmitting(true);
    
    // Giả lập lưu trữ thành công và chuyển bước mượt mà (không dùng Notion nữa)
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      
      // Increment local visual count for UX immediate feedback
      setTotalSubmissions(prev => prev + 1);
      
      // Update local storage to track "real" submissions to enforce the 30 limit
      const stored = localStorage.getItem('total_registrations');
      const currentReal = stored ? parseInt(stored) : 0;
      localStorage.setItem('total_registrations', (currentReal + 1).toString());
    }, 600);
  };

  const handleShare = async () => {
    const shareData = {
        title: 'Tặng Website Chuyên Nghiệp - Đinh Khánh Tùng',
        text: 'Chỉ dành cho 5 người nhanh tay nhất. Đăng ký nhận website chuẩn SEO miễn phí ngay.',
        url: window.location.href
    };
    
    if (navigator.share) {
        try {
            await navigator.share(shareData);
        } catch (err) {
            console.log('Share canceled');
        }
    } else {
        // Fallback: Copy to clipboard
        navigator.clipboard.writeText(window.location.href);
        alert('Đã sao chép liên kết vào bộ nhớ tạm!');
    }
  };

  // Scarcity Calculation for Display (Always 4/5 initially)
  const displayCount = totalSubmissions > TOTAL_GIVEAWAY_SLOTS ? TOTAL_GIVEAWAY_SLOTS : totalSubmissions; 
  const remainingSlotsDisplay = TOTAL_GIVEAWAY_SLOTS - displayCount;

  // --- VIEW: Campaign Ended (If > 30) ---
  if (isCampaignEnded) {
      return (
          <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
              <div className="text-center max-w-md bg-white p-8 rounded-2xl shadow-xl">
                  <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-slate-800 mb-2">Chương trình đã kết thúc</h2>
                  <p className="text-slate-600">
                      Rất tiếc, đã đủ số lượng người đăng ký. Hẹn gặp lại bạn trong chương trình lần sau.
                  </p>
              </div>
          </div>
      )
  }

  // --- VIEW: Success ---
  const generateShareMessage = () => {
    return `[ĐĂNG KÝ NHẬN WEBSITE MIỄN PHÍ]
- Loại Web: ${formData.webType === WebType.LANDING ? 'Landing Page / Giới thiệu' : 'Bán hàng / E-commerce'}
- Tên Web dự kiến: ${formData.webName}
- Mô tả dịch vụ: ${formData.description}
- Số điện thoại (Zalo): ${formData.phone}
- Email: ${formData.email}
- Địa chỉ: ${formData.address}`;
  };

  const handleCopyAndGoToZalo = () => {
    const text = generateShareMessage();
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      
      // Mở Zalo trong tab mới sau khi copy
      setTimeout(() => {
        window.open(`https://zalo.me/${ADMIN_ZALO_PHONE}`, '_blank');
      }, 500);
    }).catch(err => {
      console.error("Lỗi copy: ", err);
      // Fallback nếu trình duyệt chặn clipboard: mở Zalo luôn
      window.open(`https://zalo.me/${ADMIN_ZALO_PHONE}`, '_blank');
    });
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-white flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
             <div className="absolute -top-[20%] -right-[20%] w-[60%] h-[60%] bg-indigo-200/20 rounded-full blur-3xl"></div>
             <div className="absolute -bottom-[20%] -left-[20%] w-[60%] h-[60%] bg-blue-200/20 rounded-full blur-3xl"></div>
        </div>

        <div className="bg-white max-w-lg w-full p-6 md:p-8 rounded-3xl shadow-2xl shadow-indigo-200/50 text-center relative z-10 animate-[scaleIn_0.3s_ease-out] border border-slate-100">
          <div className="w-20 h-20 bg-gradient-to-br from-green-100 to-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner border border-green-100">
            <CheckCircle2 className="w-10 h-10 text-emerald-600" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-3 tracking-tight">Đăng Ký Thành Công!</h2>
          <p className="text-slate-600 mb-6 text-sm md:text-base leading-relaxed">
            Để được xác nhận và nhận bàn giao website trong vòng 24h, vui lòng gửi thông tin đăng ký qua Zalo của <strong>Đinh Khánh Tùng</strong>.
          </p>

          {/* Tin nhắn mẫu để khách hàng xem trước */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left my-5 relative group overflow-hidden max-h-[200px] overflow-y-auto">
              <div className="absolute right-2 top-2 opacity-80 hover:opacity-100 transition-opacity">
                  <button 
                      onClick={() => {
                          navigator.clipboard.writeText(generateShareMessage());
                          setCopied(true);
                          setTimeout(() => setCopied(false), 2000);
                      }}
                      className="p-1.5 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors shadow-sm flex items-center gap-1 text-xs text-slate-500 font-medium"
                      title="Sao chép tin nhắn"
                  >
                      {copied ? (
                          <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-600">Đã copy</span>
                          </>
                      ) : (
                          <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Sao chép</span>
                          </>
                      )}
                  </button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs text-slate-700 leading-relaxed pt-2">
                  {generateShareMessage()}
              </pre>
          </div>
          
          <div className="flex flex-col gap-3">
              <button 
                onClick={handleCopyAndGoToZalo}
                className="w-full px-6 py-4 bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-600 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
              >
                {copied ? <Check className="w-5 h-5" /> : <Send className="w-5 h-5" />}
                {copied ? 'Đã copy! Đang mở Zalo...' : 'Sao chép & Gửi qua Zalo'}
              </button>
              
              <p className="text-[11px] text-slate-400 leading-normal mb-2">
                 * Hệ thống sẽ tự động sao chép thông tin đăng ký của bạn. Bạn chỉ cần mở cửa sổ chat Zalo vừa mở ra, nhấn <strong>Dán (Ctrl + V)</strong> và gửi đi.
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <button 
                    onClick={handleShare}
                    className="px-4 py-2.5 bg-white text-slate-700 font-semibold text-xs rounded-xl hover:bg-slate-50 transition border border-slate-200 flex items-center justify-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Chia sẻ link
                  </button>
                  
                  <button 
                    onClick={() => window.location.reload()}
                    className="px-4 py-2.5 bg-white text-slate-500 font-semibold text-xs rounded-xl hover:bg-slate-50 transition border border-slate-200"
                  >
                    Làm lại từ đầu
                  </button>
              </div>
          </div>
        </div>
      </div>
    );
  }

  // Typeform-style specific classes
  const inputContainerClass = "w-full animate-[fadeIn_0.4s_ease-out]";
  const bigLabelClass = "block text-xl md:text-2xl font-bold text-slate-800 mb-3 md:mb-5 leading-tight";
  // Add conditional border color based on error
  const getInputClass = (hasError: boolean) => 
    `w-full p-4 md:p-5 text-lg md:text-xl border-2 ${hasError ? 'border-red-400 bg-red-50 focus:border-red-500 focus:ring-red-100' : 'border-slate-200 bg-white focus:border-indigo-600 focus:ring-indigo-100'} text-slate-900 placeholder:text-slate-400 rounded-xl focus:ring-4 outline-none transition-all shadow-sm font-medium`;

  // --- VIEW: Welcome Screen ---
  if (!hasStarted) {
    return (
      <div className="min-h-screen bg-white font-sans text-slate-900 relative flex flex-col items-center justify-center p-4">
         <RecentPopup />
         
         {/* Top Bar for Scarcity */}
         <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10">
             <div className="flex items-center gap-2">
                <Gift className="w-6 h-6 text-indigo-600" />
                <span className="font-bold text-slate-800 text-lg">Quà tặng Web</span>
             </div>
             <div className="flex items-center gap-3 bg-white/80 backdrop-blur px-3 py-1.5 rounded-full border border-slate-100 shadow-sm">
                 <CountdownTimer />
                 <span className="text-xs font-bold bg-red-100 text-red-600 px-2 py-1 rounded-full whitespace-nowrap">
                    Còn {remainingSlotsDisplay} suất
                 </span>
             </div>
         </div>

         <div className="max-w-2xl w-full text-center relative z-10 pt-12">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-sm mb-6 animate-bounce">
                <Sparkles className="w-4 h-4" />
                Dành cho {TOTAL_GIVEAWAY_SLOTS} người nhanh tay nhất
            </div>
            
            <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 mb-6 leading-tight tracking-tight">
                Sở hữu Website<br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                    Chuyên Nghiệp Miễn Phí
                </span>
            </h1>

            <p className="text-lg md:text-xl text-slate-600 mb-10 leading-relaxed max-w-lg mx-auto">
                Giúp bạn xây dựng hình ảnh uy tín trên Online. <br/>
                Chuẩn SEO, giao diện đẹp, bàn giao trong 24h.
            </p>

            {/* Feature List: Updated to be a centered block with left-aligned items */}
            <div className="flex flex-col gap-4 w-fit mx-auto items-start mb-12 pl-2">
                <div className="flex items-center gap-3 text-slate-700 font-medium text-lg">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center shrink-0 shadow-sm">
                        <Check className="w-5 h-5 text-green-600" />
                    </div>
                    Thiết kế Landing Page
                </div>
                 <div className="flex items-center gap-3 text-slate-700 font-medium text-lg">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center shrink-0 shadow-sm">
                        <Check className="w-5 h-5 text-green-600" />
                    </div>
                    Tích hợp Zalo/Hotline
                </div>
                 <div className="flex items-center gap-3 text-slate-700 font-medium text-lg">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center shrink-0 shadow-sm">
                        <Check className="w-5 h-5 text-green-600" />
                    </div>
                    Hỗ trợ trọn đời
                </div>
            </div>

            <button 
                onClick={() => setHasStarted(true)}
                className="group relative inline-flex items-center justify-center gap-3 px-10 py-5 bg-slate-900 text-white font-bold text-xl rounded-2xl hover:bg-slate-800 transition-all transform hover:-translate-y-1 hover:shadow-2xl shadow-xl shadow-slate-200 w-full md:w-auto"
            >
                Bắt đầu đăng ký ngay
                <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
                    <div className="absolute top-0 left-0 w-full h-full bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
            </button>
            
            <p className="mt-6 text-slate-400 text-sm">
                * Chỉ mất khoảng 60 giây để hoàn tất
            </p>
         </div>

         {/* Decorative Blobs */}
         <div className="absolute top-1/4 right-0 w-64 h-64 bg-purple-200/30 rounded-full blur-3xl -z-10"></div>
         <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-200/30 rounded-full blur-3xl -z-10"></div>
      </div>
    );
  }

  // --- VIEW: Wizard Form ---
  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900 relative flex flex-col">
      <RecentPopup />
      
      {/* Background Decor */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 inset-x-0 h-[400px] bg-gradient-to-b from-indigo-50/80 to-transparent"></div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]">
            <div className="bg-white rounded-2xl md:rounded-3xl p-6 md:p-8 w-full max-w-sm shadow-2xl animate-[scaleIn_0.3s_ease-out]">
                <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-5">
                    <Share2 className="w-8 h-8 text-indigo-600" />
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-center text-slate-900 mb-3">Một bước nhỏ cuối cùng</h3>
                <p className="text-slate-600 text-center mb-6 leading-relaxed">
                    Chúng tôi tặng bạn website miễn phí với tất cả tâm huyết. 
                    <br/><br/>
                    Để giúp cộng đồng biết đến giá trị này, bạn vui lòng <strong>cam kết sẽ chia sẻ</strong> thông tin về sản phẩm và tác giả <strong>Đinh Khánh Tùng</strong> sau khi nhận web nhé?
                </p>
                
                {/* Honeypot Field (Invisible) */}
                <input 
                    type="text" 
                    name="website_url_honeypot" 
                    value={botField}
                    onChange={(e) => setBotField(e.target.value)}
                    className="opacity-0 absolute top-0 left-0 h-0 w-0 z-[-1]"
                    tabIndex={-1}
                    autoComplete="off"
                />

                <div className="flex flex-col gap-3">
                    <button 
                        onClick={handleFinalSubmit}
                        className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all active:scale-[0.98]"
                    >
                        Tôi đồng ý & Đăng ký ngay
                    </button>
                    <button 
                        onClick={() => setShowConfirmation(false)}
                        className="w-full py-3.5 bg-white border border-slate-200 text-slate-600 font-semibold rounded-xl hover:bg-slate-50 transition-colors"
                    >
                        Quay lại kiểm tra
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Header & Progress */}
      <div className="relative z-20 bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0">
        <div className="max-w-3xl mx-auto px-4 py-3 flex justify-between items-center">
             <div className="flex items-center gap-2">
                <Gift className="w-5 h-5 text-indigo-600" />
                <span className="font-bold text-slate-800 hidden sm:inline">Quà tặng Website</span>
             </div>
             <div className="flex items-center gap-3">
                 <CountdownTimer />
             </div>
        </div>
        {/* Progress Bar for Steps */}
        <div className="h-1 w-full bg-slate-100">
            <div 
                className="h-full bg-indigo-600 transition-all duration-500 ease-out"
                style={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
            ></div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 relative z-10 min-h-[500px]">
        <div className="w-full max-w-2xl mx-auto">
            
            {/* Display the Fake Scarcity Progress Bar */}
            {currentStep > 0 && (
                <ProgressBar current={displayCount} total={TOTAL_GIVEAWAY_SLOTS} />
            )}
            
            {/* Step 0: Web Type Selection */}
            {currentStep === 0 && (
                <div className={inputContainerClass}>
                    <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-8 text-center">
                        Bạn muốn làm loại website nào?
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <button
                            onClick={() => {
                                setFormData(prev => ({...prev, webType: WebType.LANDING}));
                                // Automatically go next after selection
                                setTimeout(() => setCurrentStep(1), 200);
                            }}
                            className={`p-6 rounded-2xl border-2 transition-all text-left group hover:shadow-xl ${formData.webType === WebType.LANDING ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600' : 'border-slate-200 bg-white hover:border-indigo-300'}`}
                        >
                            <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                <Layout className="w-6 h-6 text-indigo-600" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 mb-1">Landing Page / Giới thiệu</h3>
                            <p className="text-sm text-slate-500">Phù hợp để quảng bá dịch vụ, công ty, hồ sơ năng lực.</p>
                        </button>

                        <button
                             onClick={() => {
                                setFormData(prev => ({...prev, webType: WebType.ECOMMERCE}));
                                // No auto next here because we want to show them the state change
                            }}
                            className={`p-6 rounded-2xl border-2 transition-all text-left group hover:shadow-xl ${formData.webType === WebType.ECOMMERCE ? 'border-orange-500 bg-orange-50 ring-1 ring-orange-500' : 'border-slate-200 bg-white hover:border-orange-300'}`}
                        >
                            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                <ShoppingCart className="w-6 h-6 text-orange-600" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 mb-1">Bán hàng / E-commerce</h3>
                            <p className="text-sm text-slate-500">Có giỏ hàng, thanh toán online, quản lý sản phẩm.</p>
                        </button>
                    </div>

                    {/* E-commerce Warning View */}
                    {formData.webType === WebType.ECOMMERCE && (
                        <div className="mt-8 p-6 bg-orange-50 border border-orange-200 rounded-2xl animate-[fadeIn_0.5s_ease-out]">
                            <div className="flex gap-4 items-start">
                                <AlertTriangle className="w-8 h-8 text-orange-600 shrink-0" />
                                <div>
                                    <h3 className="font-bold text-orange-900 text-lg mb-2">Thông báo quan trọng</h3>
                                    <p className="text-orange-800 leading-relaxed mb-6">
                                        Web bán hàng sẽ mất rất nhiều thời gian để xây dựng hệ thống.
                                        Do đó, chương trình tặng miễn phí lần này <strong>không có web bán hàng</strong>.
                                        <br/><br/>
                                        Nếu bạn có nhu cầu làm web bán hàng, vui lòng liên hệ riêng để được tư vấn.
                                    </p>
                                    <a 
                                        href="#" 
                                        className="inline-flex items-center gap-2 px-6 py-3 bg-orange-600 text-white font-bold rounded-xl hover:bg-orange-700 transition-colors shadow-lg shadow-orange-200"
                                    >
                                        Tư vấn Web Bán Hàng
                                        <ExternalLink className="w-4 h-4" />
                                    </a>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Step 1: Web Name */}
            {currentStep === 1 && (
                <div className={inputContainerClass}>
                    <label htmlFor="webName" className={bigLabelClass}>
                        <span className="text-indigo-600 text-lg block mb-1 font-semibold uppercase tracking-wider">Câu hỏi 1/4</span>
                        Tên website bạn dự định đặt là gì?
                    </label>
                    <div className="relative">
                        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-6 h-6" />
                        <input
                            ref={inputRef}
                            id="step-input-1"
                            type="text"
                            name="webName"
                            value={formData.webName}
                            onChange={handleChange}
                            onKeyDown={handleKeyDown}
                            placeholder="VD: noithatminhanh.com"
                            className={`${getInputClass(!!error && currentStep === 1)} pl-14 md:pl-16`}
                        />
                    </div>
                    {error && currentStep === 1 && (
                        <p className="text-red-500 mt-2 font-medium flex items-center gap-1.5 animate-[shake_0.5s_ease-in-out]">
                            <AlertCircle className="w-4 h-4" /> {error}
                        </p>
                    )}
                </div>
            )}

            {/* Step 2: Description */}
            {currentStep === 2 && (
                <div className={inputContainerClass}>
                    <div className="mb-4">
                        <label htmlFor="description" className="text-xl md:text-2xl font-bold text-slate-800 leading-tight m-0">
                             <span className="text-indigo-600 text-lg block mb-1 font-semibold uppercase tracking-wider">Câu hỏi 2/4</span>
                             Mô tả ngắn gọn về dịch vụ của bạn?
                        </label>
                    </div>
                    <textarea
                        ref={inputRef}
                        id="step-input-2"
                        name="description"
                        rows={4}
                        value={formData.description}
                        onChange={handleChange}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleNext();
                            }
                        }}
                        placeholder="VD: Chuyên cung cấp bàn ghế văn phòng, thiết kế nội thất trọn gói giá rẻ tại Hà Nội..."
                        className={`${getInputClass(!!error && currentStep === 2)} resize-none`}
                    />
                    {error && currentStep === 2 ? (
                        <p className="text-red-500 mt-2 font-medium flex items-center gap-1.5 animate-[shake_0.5s_ease-in-out]">
                             <AlertCircle className="w-4 h-4" /> {error}
                        </p>
                    ) : (
                        <p className="text-slate-400 text-sm mt-3 flex items-center gap-1">
                            <AlignLeft className="w-4 h-4" />
                            Tip: Hãy mô tả ngắn gọn những điểm nổi bật nhất về dịch vụ của bạn.
                        </p>
                    )}
                </div>
            )}

            {/* Step 3: Contact */}
            {currentStep === 3 && (
                <div className={inputContainerClass}>
                     <label className={bigLabelClass}>
                        <span className="text-indigo-600 text-lg block mb-1 font-semibold uppercase tracking-wider">Câu hỏi 3/4</span>
                        Chúng tôi có thể gửi thông tin quà tặng qua đâu?
                    </label>
                    <div className="space-y-4">
                        <div className="relative">
                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-6 h-6" />
                            <input
                                ref={inputRef}
                                id="step-input-3"
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                onKeyDown={handleKeyDown}
                                placeholder="Số điện thoại (Zalo)..."
                                className={`${getInputClass(!!error && error.includes('điện thoại') && currentStep === 3)} pl-14 md:pl-16`}
                            />
                        </div>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-6 h-6" />
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                onKeyDown={handleKeyDown}
                                placeholder="Địa chỉ Email..."
                                className={`${getInputClass(!!error && error.includes('Email') && currentStep === 3)} pl-14 md:pl-16`}
                            />
                        </div>
                    </div>
                    {error && currentStep === 3 && (
                        <p className="text-red-500 mt-2 font-medium flex items-center gap-1.5 animate-[shake_0.5s_ease-in-out]">
                            <AlertCircle className="w-4 h-4" /> {error}
                        </p>
                    )}
                </div>
            )}

            {/* Step 4: Address */}
            {currentStep === 4 && (
                 <div className={inputContainerClass}>
                    <label htmlFor="address" className={bigLabelClass}>
                        <span className="text-indigo-600 text-lg block mb-1 font-semibold uppercase tracking-wider">Câu hỏi cuối</span>
                        Địa chỉ doanh nghiệp/cửa hàng của bạn ở đâu?
                    </label>
                    <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-6 h-6" />
                        <input
                            ref={inputRef}
                            id="step-input-4"
                            type="text"
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            onKeyDown={handleKeyDown}
                            placeholder="VD: 123 Cầu Giấy, Hà Nội"
                            className={`${getInputClass(!!error && currentStep === 4)} pl-14 md:pl-16`}
                        />
                    </div>
                     {error && currentStep === 4 && (
                        <p className="text-red-500 mt-2 font-medium flex items-center gap-1.5 animate-[shake_0.5s_ease-in-out]">
                            <AlertCircle className="w-4 h-4" /> {error}
                        </p>
                    )}
                </div>
            )}

            {/* Navigation Buttons */}
            {!(currentStep === 0 && formData.webType === WebType.ECOMMERCE) && (
                <div className="flex items-center justify-between mt-8 md:mt-12 animate-[fadeIn_0.6s_ease-out] gap-3">
                    <div className="flex-1 md:flex-none">
                        {currentStep > 0 && (
                            <button 
                                onClick={handleBack}
                                className="text-slate-500 font-bold hover:text-slate-800 flex items-center justify-center gap-1 transition-colors px-4 py-3 bg-white border border-slate-200 rounded-xl md:border-0 md:bg-transparent md:p-2 w-full md:w-auto hover:bg-slate-50 md:hover:bg-transparent"
                            >
                                <ChevronLeft className="w-5 h-5" />
                                <span className="md:inline">Quay lại</span>
                            </button>
                        )}
                    </div>
                    
                    <div className="flex-1 md:flex-none flex justify-end">
                        <button
                            onClick={handleNext}
                            disabled={isSubmitting}
                            className="group relative flex items-center justify-center gap-2 px-6 py-4 md:px-8 md:py-4 bg-slate-900 text-white font-bold text-lg rounded-xl shadow-xl shadow-slate-300 hover:bg-slate-800 transition-all transform hover:-translate-y-1 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed whitespace-nowrap w-full md:w-auto"
                        >
                            {isSubmitting ? 'Đang xử lý...' : (
                                <>
                                    {currentStep === totalSteps - 1 ? 'Hoàn tất' : 'Tiếp tục'}
                                    {currentStep !== totalSteps - 1 && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
                                </>
                            )}
                        </button>
                    </div>
                    
                    <div className="hidden md:flex flex-none justify-end w-24">
                        {currentStep < totalSteps - 1 && (
                            <span className="text-xs text-slate-400 font-medium bg-slate-100 px-2 py-1 rounded border border-slate-200 whitespace-nowrap">
                                Nhấn <strong>Enter ↵</strong>
                            </span>
                        )}
                    </div>
                </div>
            )}

        </div>
      </div>
      
      {/* Footer info */}
      <div className="p-4 text-center text-xs text-slate-400 relative z-10">
        <ShieldCheck className="w-3 h-3 inline mr-1" />
        Bảo mật 100% • Phát triển bởi Team Đinh Khánh Tùng
      </div>
    </div>
  );
}

export default App;
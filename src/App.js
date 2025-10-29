// src/App.js
import React, { useState, useEffect, useRef } from 'react';
import { Brain, Calendar, Clock, FileText, MessageSquare, Settings, User, Upload, ChevronLeft, ChevronRight, X, CheckCircle, Trophy, Loader, AlertCircle } from 'lucide-react';
import { geminiService } from './services/geminiService';

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [messages, setMessages] = useState([
    { sender: 'ai', content: "Initializing AI Study Assistant..." }
  ]);
  const [userInput, setUserInput] = useState('');
  const [studyPlan, setStudyPlan] = useState(null);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [timer, setTimer] = useState({ minutes: 25, seconds: 0, isRunning: false, isBreak: false });
  const [uploadedFile, setUploadedFile] = useState(null);
  const [summary, setSummary] = useState('');
  const [stats, setStats] = useState({
    studyHours: 12.4,
    tasks: 6,
    focusScore: 78,
    streak: 5,
    pomodoros: 8
  });
  const [isLoading, setIsLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState('checking'); // 'checking', 'connected', 'error'

  const chatBoxRef = useRef(null);

  // Check API status on component mount
  useEffect(() => {
    const checkApiStatus = async () => {
      try {
        // Test the API with a simple message
        await geminiService.sendMessage('Hello');
        setApiStatus('connected');
        setMessages([{ 
          sender: 'ai', 
          content: "Hello! I'm your AI Study Assistant powered by Gemini. I can help you create study plans, explain difficult topics, and generate quizzes. What would you like to learn today?" 
        }]);
      } catch (error) {
        console.error('API connection failed:', error);
        setApiStatus('error');
        setMessages([{ 
          sender: 'ai', 
          content: `I'm having trouble connecting to the AI service. Error: ${error.message}. You can still use the basic features of the study planner.` 
        }]);
      }
    };

    checkApiStatus();
  }, []);

  // Timer useEffect
  useEffect(() => {
    let interval;
    if (timer.isRunning) {
      interval = setInterval(() => {
        setTimer(prev => {
          if (prev.seconds === 0) {
            if (prev.minutes === 0) {
              // Timer completed
              clearInterval(interval);
              const newIsBreak = !prev.isBreak;
              alert(newIsBreak ? "Great job! Take a 5-minute break." : "Break time is over! Time to focus again.");
              return {
                minutes: newIsBreak ? 5 : 25,
                seconds: 0,
                isRunning: false,
                isBreak: newIsBreak
              };
            }
            return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
          }
          return { ...prev, seconds: prev.seconds - 1 };
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer.isRunning]);

  // Auto-scroll chat
  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!userInput.trim() || isLoading) return;

    const newUserMessage = { sender: 'user', content: userInput };
    setMessages(prev => [...prev, newUserMessage]);
    setUserInput('');
    setIsLoading(true);

    try {
      const aiResponse = await geminiService.sendMessage(userInput);
      setMessages(prev => [...prev, { sender: 'ai', content: aiResponse }]);
      
      // Check if the message is about creating a study plan
      if (userInput.toLowerCase().includes('study plan') || userInput.toLowerCase().includes('schedule')) {
        await handleStudyPlanRequest(userInput);
      }
      
      // Check if the message is about generating a quiz
      if (userInput.toLowerCase().includes('quiz') || userInput.toLowerCase().includes('test')) {
        setMessages(prev => [...prev, { 
          sender: 'ai', 
          content: "I can generate a quiz based on your study plan. Click the 'Generate Quiz' button in the sidebar to get started!" 
        }]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => [...prev, { 
        sender: 'ai', 
        content: `I apologize, but I'm having trouble connecting right now. Error: ${error.message}. Please check your API key configuration.` 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStudyPlanRequest = async (userMessage) => {
    try {
      setIsLoading(true);
      let subject = extractSubject(userMessage);
      
      const plan = await geminiService.generateStudyPlan(subject);
      setStudyPlan(plan);
      
      setMessages(prev => [...prev, { 
        sender: 'ai', 
        content: `I've created a comprehensive study plan for ${subject}. You can view it in your study planner section. Would you like me to generate a quiz based on this plan?` 
      }]);
    } catch (error) {
      console.error('Error generating study plan:', error);
      setMessages(prev => [...prev, { 
        sender: 'ai', 
        content: "I had trouble creating a detailed study plan, but I've set up a basic structure for you. You can still generate quizzes based on it!" 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const extractSubject = (message) => {
    const lowerMessage = message.toLowerCase();
    if (lowerMessage.includes('math')) return "Mathematics";
    if (lowerMessage.includes('science')) return "Science";
    if (lowerMessage.includes('history')) return "History";
    if (lowerMessage.includes('programming')) return "Programming";
    if (lowerMessage.includes('physics')) return "Physics";
    if (lowerMessage.includes('chemistry')) return "Chemistry";
    if (lowerMessage.includes('biology')) return "Biology";
    if (lowerMessage.includes('english')) return "English";
    if (lowerMessage.includes('spanish')) return "Spanish";
    return "your chosen subject";
  };

  const generateQuiz = async () => {
    if (!studyPlan) return;
    
    try {
      setIsLoading(true);
      const questions = await geminiService.generateQuiz(studyPlan.subject, 5);
      setQuizQuestions(questions);
      setUserAnswers(new Array(questions.length).fill(null));
      setCurrentQuestionIndex(0);
      setQuizCompleted(false);
      setShowQuizModal(true);
    } catch (error) {
      console.error('Error generating quiz:', error);
      alert('Failed to generate quiz. Using fallback questions.');
      // Fallback to basic questions
      setQuizQuestions([
        {
          question: `What is the main topic for Day 1 in your ${studyPlan.subject} study plan?`,
          options: ["Introduction", "Core Concepts", "Practice Problems", "Review"],
          correctAnswer: 0,
          explanation: "The first day typically covers introductory concepts."
        },
        {
          question: `How would you approach studying ${studyPlan.subject} effectively?`,
          options: [
            "Start with basics and build up",
            "Jump to advanced topics",
            "Only read theory",
            "Skip practice exercises"
          ],
          correctAnswer: 0,
          explanation: "Building from basics to advanced topics is the most effective approach."
        }
      ]);
      setUserAnswers(new Array(2).fill(null));
      setCurrentQuestionIndex(0);
      setQuizCompleted(false);
      setShowQuizModal(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerSelect = (answerIndex) => {
    const newAnswers = [...userAnswers];
    newAnswers[currentQuestionIndex] = answerIndex;
    setUserAnswers(newAnswers);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < quizQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const submitQuiz = () => {
    setQuizCompleted(true);
  };

  const startTimer = () => {
    setTimer(prev => ({ ...prev, isRunning: true }));
  };

  const pauseTimer = () => {
    setTimer(prev => ({ ...prev, isRunning: false }));
  };

  const resetTimer = () => {
    setTimer({
      minutes: timer.isBreak ? 5 : 25,
      seconds: 0,
      isRunning: false,
      isBreak: timer.isBreak
    });
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadedFile(file);
    setIsLoading(true);
    
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const content = e.target.result;
        
        // Use the new summarizeContent method
        const summaryText = await geminiService.summarizeContent(content.substring(0, 2000), file.type);
        setSummary(summaryText);
      } catch (error) {
        console.error('Error summarizing file:', error);
        setSummary("I had trouble summarizing this file. The AI service might be unavailable. Please try again later or check the console for details.");
      } finally {
        setIsLoading(false);
      }
    };
    
    // Handle different file types
    if (file.type === 'application/pdf') {
      // For PDFs, we'd need a PDF parser in a real app
      reader.readAsText(file);
    } else if (file.type.includes('text') || file.type.includes('document')) {
      reader.readAsText(file);
    } else {
      // For binary files, show a message
      setSummary("This file type cannot be processed for summarization. Please upload a text-based file (PDF, TXT, DOC, etc.).");
      setIsLoading(false);
    }
  };

  const formatTime = (minutes, seconds) => {
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const clearChat = () => {
    setMessages([
      { sender: 'ai', content: apiStatus === 'connected' 
        ? "Hello! I'm your AI Study Assistant powered by Gemini. I can help you create study plans, explain difficult topics, and generate quizzes. What would you like to learn today?"
        : "Hello! I'm your Study Assistant. Note: Gemini AI is not configured. Please check your API key setup. I can still help with basic study planning using fallback data."
      }
    ]);
    geminiService.resetChat();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* API Status Indicator */}
      {apiStatus === 'error' && (
        <div className="bg-red-500 text-white p-2 text-center">
          <AlertCircle className="inline h-4 w-4 mr-2" />
          AI Service Connection Failed - Check Console for Details
        </div>
      )}

      {/* Background Animation */}
      <div className="bg-animation">
        <div className="bg-circle"></div>
        <div className="bg-circle"></div>
        <div className="bg-circle"></div>
      </div>

      {/* Header */}
      <header className="header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-md hover:bg-gray-100 text-gray-600"
              >
                <ChevronLeft className={`h-6 w-6 transition-transform ${sidebarOpen ? '' : 'rotate-180'}`} />
              </button>
              <div className="flex items-center gap-2">
                <Brain className="h-8 w-8 text-indigo-600" />
                <span className="font-semibold text-lg text-gray-900">AI Study Planner</span>
                <span className="text-xs bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-2 py-1 rounded-full">
                  Gemini Powered
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <input 
                type="search" 
                placeholder="Search topics, notes or tasks"
                className="input w-64"
              />
              <button className="btn btn-primary">
                New Task
              </button>
              <img 
                src="https://api.dicebear.com/6.x/initials/svg?seed=FH"
                alt="avatar" 
                className="h-8 w-8 rounded-full" 
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 grid grid-cols-12 gap-6">
        
        {/* Sidebar */}
        {sidebarOpen && (
          <aside className="col-span-3 sidebar sticky top-20 h-[75vh] overflow-auto">
            <div className="mb-4">
              <h3 className="font-semibold text-gray-200">Profile</h3>
              <p className="text-sm text-gray-400">Fahad Husain — B.Tech / Semester</p>
              <div className={`text-xs mt-1 ${apiStatus === 'connected' ? 'text-green-400' : 'text-red-400'}`}>
                Status: {apiStatus === 'connected' ? 'AI Connected' : 'AI Offline'}
              </div>
            </div>

            <nav className="space-y-2">
              {['dashboard', 'planner', 'calendar', 'resources', 'ai-assistant', 'settings'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`sidebar-item w-full text-left ${
                    activeTab === tab ? 'active' : 'text-gray-400'
                  }`}
                >
                  {tab.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                </button>
              ))}
            </nav>

            <div className="mt-6">
              <h4 className="text-sm font-medium text-gray-400">Today's Focus</h4>
              <ul className="mt-3 space-y-2 text-sm">
                <li className="flex justify-between items-center text-gray-300">
                  <span>Math — Linear Algebra</span>
                  <span className="text-xs text-gray-500">1.5h</span>
                </li>
                <li className="flex justify-between items-center text-gray-300">
                  <span>DBMS — Normalization</span>
                  <span className="text-xs text-gray-500">1h</span>
                </li>
              </ul>
            </div>

            <div className="mt-6">
              <h4 className="text-sm font-medium text-gray-400">Habits</h4>
              <div className="mt-2 flex gap-2">
                <div className="px-3 py-1 rounded-full bg-green-500 bg-opacity-20 text-green-300 text-xs">
                  Study streak: {stats.streak}
                </div>
                <div className="px-3 py-1 rounded-full bg-yellow-500 bg-opacity-20 text-yellow-300 text-xs">
                  Pomodoros: {stats.pomodoros}
                </div>
              </div>
            </div>

            {studyPlan && (
              <div className="mt-6">
                <h4 className="text-sm font-medium text-gray-400">Current Study Plan</h4>
                <p className="text-sm mt-1 text-gray-300">{studyPlan.subject}</p>
                <button 
                  onClick={generateQuiz}
                  className="btn btn-primary w-full mt-2 text-sm"
                  disabled={isLoading}
                >
                  {isLoading ? <Loader className="h-4 w-4 animate-spin" /> : 'Generate Quiz'}
                </button>
              </div>
            )}
          </aside>
        )}

        {/* Main Content */}
        <main className={`${sidebarOpen ? 'col-span-6' : 'col-span-9'} space-y-6`}>
          
          {/* Quick Stats */}
          <section className="grid grid-cols-3 gap-4">
            <div className="stat-card fade-in">
              <h5 className="text-sm text-gray-400">Study Hours (Week)</h5>
              <div className="mt-2 text-2xl font-semibold text-gradient">{stats.studyHours}h</div>
              <div className="text-xs text-gray-500 mt-1">Goal: 15h</div>
              <div className="progress-bar">
                <div className="progress-fill" style={{width: '75%'}}></div>
              </div>
            </div>

            <div className="stat-card fade-in">
              <h5 className="text-sm text-gray-400">Tasks</h5>
              <div className="mt-2 text-2xl font-semibold text-gradient">{stats.tasks}</div>
              <div className="text-xs text-gray-500 mt-1">Due: 2</div>
              <div className="progress-bar">
                <div className="progress-fill" style={{width: '60%'}}></div>
              </div>
            </div>

            <div className="stat-card fade-in">
              <h5 className="text-sm text-gray-400">Focus Score</h5>
              <div className="mt-2 text-2xl font-semibold text-gradient">{stats.focusScore}%</div>
              <div className="text-xs text-gray-500 mt-1">Avg session: 42m</div>
              <div className="progress-bar">
                <div className="progress-fill" style={{width: '78%'}}></div>
              </div>
            </div>
          </section>

          {/* Planner + Calendar */}
          <section className="grid grid-cols-2 gap-4">
            <div className="card min-h-[360px]">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-semibold text-gray-200">Today's Plan</h3>
                <button className="text-sm text-indigo-400 hover:text-indigo-300">Edit</button>
              </div>

              <ul className="space-y-3 text-sm">
                <li className="study-plan-item">
                  <div className="flex justify-between">
                    <div>
                      <div className="font-medium text-gray-200">Linear Algebra</div>
                      <div className="text-xs text-gray-400">9:00 AM — 10:30 AM</div>
                    </div>
                    <div className="text-gray-500 text-xs">Priority: High</div>
                  </div>
                </li>

                <li className="study-plan-item">
                  <div className="flex justify-between">
                    <div>
                      <div className="font-medium text-gray-200">DBMS Exercises</div>
                      <div className="text-xs text-gray-400">11:00 AM — 12:00 PM</div>
                    </div>
                    <div className="text-gray-500 text-xs">Priority: Medium</div>
                  </div>
                </li>

                <li className="study-plan-item">
                  <div className="flex justify-between">
                    <div>
                      <div className="font-medium text-gray-200">Revision — Past Papers</div>
                      <div className="text-xs text-gray-400">4:00 PM — 6:00 PM</div>
                    </div>
                    <div className="text-gray-500 text-xs">Priority: Low</div>
                  </div>
                </li>
              </ul>

              {/* AI Generated Study Plan */}
              {studyPlan && (
                <div className="mt-4 border-t border-gray-700 pt-3 slide-in-up">
                  <h4 className="font-semibold text-indigo-400 mb-2">AI Generated Study Plan: {studyPlan.subject}</h4>
                  <div className="space-y-2 text-sm">
                    {studyPlan.days.map((day, index) => (
                      <div key={index} className="study-plan-item">
                        <div className="flex justify-between items-center">
                          <div>
                            <span className="font-medium text-gray-300">{day.day}:</span>
                            <span className="text-gray-400 ml-2">{day.topic}</span>
                          </div>
                          <span className="text-xs text-gray-500">{day.duration}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="card min-h-[360px]">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-semibold text-gray-200">Calendar</h3>
                <span className="text-sm text-gray-400">Week view</span>
              </div>
              <div className="w-full h-[280px] bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg flex items-center justify-center border border-gray-700">
                <Calendar className="h-12 w-12 text-gray-600" />
              </div>
              <p className="text-xs text-gray-500 mt-3">(Integrate FullCalendar later)</p>
            </div>
          </section>

          {/* Resources + Quiz */}
          <section className="grid grid-cols-2 gap-4">
            <div className="card">
              <h3 className="font-semibold text-gray-200">Resources</h3>
              <p className="text-sm text-gray-400">Upload notes, PDFs, or add links</p>
              <div className="mt-3">
                <input 
                  type="file" 
                  onChange={handleFileUpload}
                  className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-500 file:text-white hover:file:bg-indigo-600"
                />
                <button 
                  className="btn btn-primary w-full mt-3"
                  disabled={isLoading || !uploadedFile}
                >
                  {isLoading ? <Loader className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  {isLoading ? 'Processing...' : 'Upload & Summarize'}
                </button>
              </div>
              
              {summary && (
                <div className="mt-4 slide-in-up">
                  <h4 className="font-medium text-gray-300 mb-2">Summary:</h4>
                  <div className="bg-gray-800 p-3 rounded-lg text-sm text-gray-300 border border-gray-700">
                    {summary}
                  </div>
                </div>
              )}
            </div>

            <div className="card">
              <h3 className="font-semibold text-gray-200">Quick Quiz</h3>
              <p className="text-sm text-gray-400">Auto-generate questions from notes</p>
              <button 
                onClick={generateQuiz}
                className="btn btn-secondary mt-4"
                disabled={isLoading}
              >
                {isLoading ? <Loader className="h-4 w-4 animate-spin" /> : 'Generate 5 questions'}
              </button>
              
              {quizQuestions.length > 0 && (
                <div className="mt-4 slide-in-up">
                  <h4 className="font-medium text-gray-300 mb-2">Quiz Preview:</h4>
                  <div className="bg-gray-800 p-3 rounded-lg text-sm text-gray-300 border border-gray-700">
                    {quizQuestions.slice(0, 2).map((q, i) => (
                      <div key={i} className="mb-2">
                        {i + 1}. {q.question}
                      </div>
                    ))}
                    <div className="text-gray-500">... and {quizQuestions.length - 2} more questions</div>
                  </div>
                  <button 
                    onClick={() => setShowQuizModal(true)}
                    className="btn btn-primary w-full mt-2 text-sm"
                  >
                    Start Quiz
                  </button>
                </div>
              )}
            </div>
          </section>
        </main>

        {/* Right Column */}
        <aside className="col-span-3 space-y-4">
          {/* AI Chat Assistant */}
          <div className="chat-container">
            <h3 className="font-semibold mb-3 flex items-center gap-2 text-gray-200">
              <MessageSquare className="h-5 w-5 text-indigo-400" />
              AI Chat Assistant
            </h3>
            <div 
              ref={chatBoxRef}
              className="border border-gray-700 rounded-lg h-80 p-2 overflow-y-auto text-sm bg-gray-900"
            >
              {messages.map((message, index) => (
                <div 
                  key={index} 
                  className={`chat-message flex mb-3 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`p-2 rounded-lg max-w-xs ${
                    message.sender === 'user' 
                      ? 'user-message' 
                      : 'ai-message'
                  }`}>
                    <p className="whitespace-pre-line">{message.content}</p>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start mb-3">
                  <div className="ai-message flex items-center gap-2">
                    <Loader className="h-4 w-4 animate-spin" />
                    <span>AI is thinking...</span>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-3 flex gap-2">
              <input 
                type="text" 
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Ask StudyBot..."
                className="input flex-1"
                disabled={isLoading}
              />
              <button 
                onClick={sendMessage}
                className="btn btn-primary"
                disabled={isLoading || !userInput.trim()}
              >
                {isLoading ? <Loader className="h-4 w-4 animate-spin" /> : 'Send'}
              </button>
            </div>
            <div className="mt-2 flex justify-between items-center">
              <p className="text-xs text-gray-500">
                💡 Try: "Create a study plan for mathematics" or "Explain linear algebra"
              </p>
              <button 
                onClick={clearChat}
                className="text-xs text-gray-500 hover:text-gray-300"
              >
                Clear Chat
              </button>
            </div>
          </div>

          {/* Pomodoro Timer */}
          <div className={`timer-container text-center ${timer.isRunning ? 'timer-active pulse-glow' : ''}`}>
            <h3 className="font-semibold mb-2 flex items-center justify-center gap-2 text-gray-200">
              <Clock className="h-5 w-5 text-indigo-400" />
              Pomodoro Timer
            </h3>
            <div className="timer-display text-4xl mb-2">
              {formatTime(timer.minutes, timer.seconds)}
            </div>
            <div className="mt-3 flex justify-center gap-2">
              <button 
                onClick={startTimer}
                disabled={timer.isRunning}
                className="btn btn-secondary text-sm disabled:opacity-50"
              >
                Start
              </button>
              <button 
                onClick={pauseTimer}
                disabled={!timer.isRunning}
                className="btn btn-secondary text-sm disabled:opacity-50"
              >
                Pause
              </button>
              <button 
                onClick={resetTimer}
                className="btn btn-secondary text-sm"
              >
                Reset
              </button>
            </div>
            <div className="mt-2 text-sm text-gray-400">
              {timer.isBreak ? 'Break Time' : 'Focus Session'}
            </div>
          </div>

          {/* Study Insights */}
          <div className="card text-sm">
            <h3 className="font-semibold mb-2 text-gray-200">Study Insights</h3>
            <div className="text-gray-300">Weak topics: Data Structures, Theory</div>
            <div className="text-gray-300">Best time: Evenings</div>
            <p className="text-xs text-gray-500 mt-2">
              (AI learns from your past activity)
            </p>
          </div>
        </aside>
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex items-center gap-3">
            <Loader className="h-6 w-6 animate-spin text-indigo-600" />
            <span>Generating content with Gemini AI...</span>
          </div>
        </div>
      )}

      {/* Quiz Modal */}
      {showQuizModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="quiz-modal w-11/12 max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gradient">Quiz Time!</h2>
              <button 
                onClick={() => setShowQuizModal(false)}
                className="text-gray-400 hover:text-gray-200"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {!quizCompleted ? (
              <>
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-gray-200">
                    Question {currentQuestionIndex + 1} of {quizQuestions.length}
                  </h3>
                  <p className="text-gray-300 mt-2">
                    {quizQuestions[currentQuestionIndex]?.question}
                  </p>
                </div>

                <div className="space-y-2">
                  {quizQuestions[currentQuestionIndex]?.options.map((option, index) => (
                    <div 
                      key={index}
                      onClick={() => handleAnswerSelect(index)}
                      className={`quiz-option ${
                        userAnswers[currentQuestionIndex] === index ? 'selected' : ''
                      }`}
                    >
                      <div className="flex items-center">
                        <div className={`w-6 h-6 rounded-full border flex items-center justify-center mr-3 ${
                          userAnswers[currentQuestionIndex] === index 
                            ? 'bg-indigo-600 border-indigo-600' 
                            : 'border-gray-500'
                        }`}>
                          {userAnswers[currentQuestionIndex] === index && (
                            <CheckCircle className="h-4 w-4 text-white" />
                          )}
                        </div>
                        <span className="text-gray-200">{option}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex justify-between">
                  <button 
                    onClick={prevQuestion}
                    disabled={currentQuestionIndex === 0}
                    className="btn btn-secondary disabled:opacity-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </button>

                  {currentQuestionIndex < quizQuestions.length - 1 ? (
                    <button 
                      onClick={nextQuestion}
                      className="btn btn-primary"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button 
                      onClick={submitQuiz}
                      className="btn bg-green-600 hover:bg-green-700 text-white"
                    >
                      Submit Quiz
                      <Trophy className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <div className="w-20 h-20 bg-green-500 bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trophy className="h-10 w-10 text-green-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-200 mb-2">Quiz Completed!</h3>
                <p className="text-gray-400 mb-4">
                  You scored {userAnswers.filter((answer, index) => answer === quizQuestions[index].correctAnswer).length} out of {quizQuestions.length}
                </p>
                <p className="text-gray-300">
                  {userAnswers.filter((answer, index) => answer === quizQuestions[index].correctAnswer).length === quizQuestions.length 
                    ? 'Perfect score! Excellent work!' 
                    : userAnswers.filter((answer, index) => answer === quizQuestions[index].correctAnswer).length >= quizQuestions.length / 2 
                    ? 'Good job! Keep studying!' 
                    : 'Review the material and try again!'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
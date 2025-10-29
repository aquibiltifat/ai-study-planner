// src/services/geminiService.js
class GeminiService {
  constructor() {
    this.useFallback = true;
    this.isConfigured = true; // Always configured since we're local
    
    console.log('🚀 Study Assistant Initialized - 100% Local Intelligence');
    console.log('✅ All features working offline - No external APIs needed');
  }

  async sendMessage(message) {
    console.log('User message:', message);
    return this.getFallbackResponse(message);
  }

  async summarizeContent(content, type = 'notes') {
    return this.getLocalSummary(content, type);
  }

  getLocalSummary(content, type = 'notes') {
    // Create a smart local summary
    const words = content.split(/\s+/);
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 10);
    
    // Extract key sentences
    const keySentences = [
      sentences[0],
      sentences[Math.floor(sentences.length * 0.3)],
      sentences[Math.floor(sentences.length * 0.6)],
      sentences[sentences.length - 1]
    ].filter(Boolean);

    const topic = this.guessTopic(content);
    
    return `📄 **Document Summary** 

**Document Type:** ${type}
**Topic:** ${topic}
**Length:** ${words.length} words, ${sentences.length} sentences

**Key Points:**
${keySentences.map((sentence, index) => `${index + 1}. ${sentence.trim()}`).join('\n')}

**Analysis:**
This ${type} focuses on ${topic}. The content begins with "${sentences[0]?.substring(0, 100)}..." and covers several important concepts that have been extracted for your study notes.

**Study Recommendations:**
• Review the key points above
• Create flashcards for important concepts
• Practice explaining the main ideas in your own words
• Connect these concepts to what you already know`;
  }

  guessTopic(content) {
    const text = content.toLowerCase();
    if (text.includes('math') || text.includes('equation') || text.includes('calculate')) return 'Mathematics';
    if (text.includes('science') || text.includes('experiment') || text.includes('research')) return 'Science';
    if (text.includes('programming') || text.includes('code') || text.includes('algorithm')) return 'Programming';
    if (text.includes('history') || text.includes('historical') || text.includes('past')) return 'History';
    if (text.includes('literature') || text.includes('book') || text.includes('story')) return 'Literature';
    if (text.includes('business') || text.includes('market') || text.includes('company')) return 'Business';
    return 'Academic Topics';
  }

  getFallbackResponse(message) {
    const lowerMessage = message.toLowerCase();
    
    // Study plan requests
    if (lowerMessage.includes('study plan') || lowerMessage.includes('schedule')) {
      const subject = this.extractSubject(message);
      return this.generateStudyPlanResponse(subject);
    }
    
    // Quiz requests
    if (lowerMessage.includes('quiz') || lowerMessage.includes('test') || lowerMessage.includes('question')) {
      const topic = this.extractSubject(message) || 'the topic';
      return `I can generate a quiz about ${topic}! Click the "Generate Quiz" button in your study plan to create practice questions with detailed explanations. This is perfect for testing your knowledge and identifying areas that need more review.`;
    }
    
    // Explanation requests
    if (lowerMessage.includes('explain') || lowerMessage.includes('what is') || lowerMessage.includes('how to')) {
      const topic = this.extractSubject(message) || 'that concept';
      return `I'd be happy to help you understand ${topic}. Here's a structured approach to learning it:

1. **Start with the basics** - Build a strong foundation
2. **Find reliable resources** - Check your textbook or trusted educational websites
3. **Practice actively** - Work through examples and problems
4. **Connect concepts** - See how it relates to what you already know
5. **Teach someone else** - Explaining helps solidify your understanding

Would you like me to create a study plan to systematically learn ${topic}?`;
    }
    
    // File upload/summary requests
    if (lowerMessage.includes('upload') || lowerMessage.includes('file') || lowerMessage.includes('summary')) {
      return "I can help summarize uploaded documents! Use the 'Upload & Summarize' feature to get intelligent summaries of your study materials. I'll extract key points, identify main concepts, and provide study recommendations to help you focus on what's most important.";
    }
    
    // Help and features
    if (lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
      return `I'm your AI Study Assistant! Here's everything I can help you with:

📚 **Smart Study Planning** - Create customized 5-day study schedules
❓ **Quiz Generation** - Make practice tests with explanations  
📄 **Document Analysis** - Upload files and get key points extracted
⏰ **Focus Timer** - Pomodoro technique for productive sessions
📊 **Progress Tracking** - Monitor your study habits and improvements
🗓️ **Study Calendar** - Plan your weekly schedule and deadlines

**Try these commands:**
• "Create a study plan for mathematics"
• "I need to learn programming" 
• "Help me study for my history exam"

Or use the interactive features in the app!`;
    }

    // Greetings
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      return "👋 Hello! I'm your AI Study Assistant! I can help you create study plans, organize your schedule, generate practice quizzes, and summarize documents. What would you like to work on today?";
    }

    // Thank you
    if (lowerMessage.includes('thank') || lowerMessage.includes('thanks')) {
      return "You're welcome! 😊 I'm glad I could help. Remember to take regular breaks during your study sessions and stay hydrated. Good luck with your studies!";
    }

    // How are you
    if (lowerMessage.includes('how are you')) {
      return "I'm doing great! Ready to help you with your studies. What subject are you working on today?";
    }
    
    // Study motivation
    if (lowerMessage.includes('motivation') || lowerMessage.includes('bored') || lowerMessage.includes('tired')) {
      return "Studying can be challenging, but remember: every expert was once a beginner! 🎯\n\nTry these tips:\n• Break your study sessions into 25-minute chunks\n• Set specific, achievable goals for each session\n• Reward yourself after completing tasks\n• Remember why you started - you're building your future!\n\nYou've got this! 💪";
    }
    
    // Default response - try to be helpful
    if (lowerMessage.includes('study') || lowerMessage.includes('learn') || lowerMessage.includes('exam')) {
      const subject = this.extractSubject(message);
      return `I can help you study ${subject}! I can create a personalized study plan, generate practice quizzes, and help you organize your learning schedule. Would you like me to create a study plan for ${subject}?`;
    }
    
    // General default response
    return "I'm here to help you with your studies! I can create study plans, generate quizzes, summarize documents, and help you stay organized. Try asking me about a specific subject or using the study planning tools in the app.";
  }

  extractSubject(message) {
    const lowerMessage = message.toLowerCase();
    const subjects = {
      'math': 'Mathematics',
      'calculus': 'Calculus', 
      'algebra': 'Algebra',
      'geometry': 'Geometry',
      'statistics': 'Statistics',
      'trigonometry': 'Trigonometry',
      'science': 'Science',
      'physics': 'Physics',
      'chemistry': 'Chemistry',
      'biology': 'Biology',
      'history': 'History',
      'programming': 'Programming',
      'computer science': 'Computer Science',
      'web development': 'Web Development',
      'javascript': 'JavaScript',
      'python': 'Python',
      'java': 'Java',
      'english': 'English',
      'literature': 'Literature',
      'writing': 'Writing',
      'grammar': 'Grammar',
      'spanish': 'Spanish',
      'french': 'French',
      'german': 'German',
      'economics': 'Economics',
      'psychology': 'Psychology',
      'philosophy': 'Philosophy',
      'art': 'Art',
      'music': 'Music',
      'business': 'Business',
      'accounting': 'Accounting'
    };

    for (const [key, value] of Object.entries(subjects)) {
      if (lowerMessage.includes(key)) {
        return value;
      }
    }
    
    // Try to extract from context
    if (lowerMessage.includes('study') || lowerMessage.includes('learn') || lowerMessage.includes('exam')) {
      const words = message.split(' ');
      const studyIndex = words.findIndex(word => 
        word.toLowerCase().includes('study') || 
        word.toLowerCase().includes('learn') ||
        word.toLowerCase().includes('exam') ||
        word.toLowerCase().includes('master')
      );
      if (studyIndex !== -1 && words[studyIndex + 1]) {
        const potentialSubject = words[studyIndex + 1].replace(/[^a-zA-Z]/g, '');
        if (potentialSubject.length > 2) {
          return potentialSubject.charAt(0).toUpperCase() + potentialSubject.slice(1);
        }
      }
    }
    
    return 'your chosen subject';
  }

  generateStudyPlanResponse(subject) {
    const plans = {
      'Mathematics': `🎯 **Mathematics Study Plan Created!**

I've designed a comprehensive 5-day study plan to help you master Mathematics:

**Day 1: Algebra Fundamentals** (2 hours)
• Review basic algebraic operations and properties
• Practice solving linear equations and inequalities
• Work on real-world word problems and applications

**Day 2: Geometry & Spatial Reasoning** (2 hours)  
• Study geometric theorems, postulates, and proofs
• Practice area, volume, and perimeter calculations
• Solve problems involving angles, triangles, and circles

**Day 3: Calculus Introduction** (2 hours)
• Learn limits, continuity, and rate of change concepts
• Practice differentiation rules and techniques
• Understand real-world applications

**Day 4: Statistics & Probability** (1.5 hours)
• Study data analysis, visualization, and interpretation
• Practice probability calculations and distributions
• Work on inference problems

**Day 5: Review & Assessment** (2 hours)
• Comprehensive review of all topics
• Timed practice exam
• Identify weak areas for focused practice

**💡 Pro Tips:**
• Practice consistently every day
• Review mistakes to understand concepts better
• Use the quiz generator to test your knowledge`,

      'Science': `🔬 **Science Study Plan Ready!**

Here's your 5-day Science study plan:

**Day 1: Scientific Method & Basics** (2 hours)
• Understand scientific method and experimental design
• Learn lab safety and equipment usage
• Study measurement and scientific notation

**Day 2: Physics Principles** (2 hours)
• Newton's laws of motion and applications
• Energy, work, power, and conservation
• Simple machines and mechanical advantage

**Day 3: Chemistry Fundamentals** (2 hours)
• Atomic structure and periodic table
• Chemical reactions and equations
• States of matter and solutions

**Day 4: Biology Essentials** (2 hours)
• Cell structure and function
• Genetics and heredity
• Ecosystems and environment

**Day 5: Integrated Review** (1.5 hours)
• Cross-disciplinary connections
• Practice integrated problems
• Real-world applications`,

      'Programming': `💻 **Programming Study Plan Activated!**

Your 5-day programming journey:

**Day 1: Programming Fundamentals** (2 hours)
• Basic syntax, variables, data types
• Control structures and logic
• Simple input/output operations

**Day 2: Functions & Modular Code** (2 hours)
• Function definition and parameters
• Code organization and best practices
• Documentation and readability

**Day 3: Data Structures** (2 hours)
• Arrays, lists, and collections
• Objects and key-value pairs
• Basic algorithms and efficiency

**Day 4: Problem Solving** (2 hours)
• Algorithm design and planning
• Debugging and testing
• Code optimization

**Day 5: Project Development** (2 hours)
• Build complete small project
• Code review and refinement
• Documentation and deployment`
    };

    return plans[subject] || `📚 **Study Plan Created for ${subject}!**

I've designed a personalized 5-day study plan:

**Week Overview:**
• **Day 1**: Foundation building with core concepts
• **Day 2**: Deep dive into main principles  
• **Day 3**: Practical application with examples
• **Day 4**: Advanced topics and problem solving
• **Day 5**: Comprehensive review and assessment

**Study Strategy:**
• Start with fundamentals before advanced topics
• Practice consistently with varied exercises
• Use active recall and self-testing
• Take structured breaks for better retention

Your plan is loaded in the study planner! Generate quizzes to test your understanding.`;
  }

  async generateStudyPlan(subject) {
    return this.getFallbackStudyPlan(subject);
  }

  async generateQuiz(topic) {
    return this.getFallbackQuiz(topic);
  }

  getFallbackStudyPlan(subject) {
    const studyPlans = {
      'Mathematics': {
        subject: 'Mathematics',
        description: 'Comprehensive math curriculum covering algebra, geometry, calculus, and statistics',
        days: [
          { 
            day: "Monday", 
            topic: "Algebra Fundamentals", 
            duration: "2 hours", 
            activities: ["Solve linear equations", "Practice word problems", "Review algebraic properties"],
            focus: "Building strong algebraic foundation"
          },
          { 
            day: "Tuesday", 
            topic: "Geometry & Measurement", 
            duration: "2 hours", 
            activities: ["Study geometric theorems", "Area calculations", "Proof practice"],
            focus: "Spatial reasoning and measurement"
          },
          { 
            day: "Wednesday", 
            topic: "Calculus Introduction", 
            duration: "2 hours", 
            activities: ["Learn derivatives", "Integration practice", "Real applications"],
            focus: "Understanding change and motion"
          },
          { 
            day: "Thursday", 
            topic: "Statistics & Probability", 
            duration: "1.5 hours", 
            activities: ["Data analysis", "Probability problems", "Statistical methods"],
            focus: "Data interpretation and analysis"
          },
          { 
            day: "Friday", 
            topic: "Review & Assessment", 
            duration: "1.5 hours", 
            activities: ["Mixed problems", "Timed test", "Error analysis"],
            focus: "Confidence building and gap identification"
          }
        ]
      },
      'Science': {
        subject: 'Science',
        description: 'Integrated science curriculum covering physics, chemistry, and biology',
        days: [
          { 
            day: "Monday", 
            topic: "Physics Principles", 
            duration: "2 hours", 
            activities: ["Laws of motion", "Energy concepts", "Practice problems"],
            focus: "Understanding physical world"
          },
          { 
            day: "Tuesday", 
            topic: "Chemistry Fundamentals", 
            duration: "2 hours", 
            activities: ["Periodic table", "Chemical reactions", "Lab safety"],
            focus: "Matter and transformations"
          },
          { 
            day: "Wednesday", 
            topic: "Biology Essentials", 
            duration: "2 hours", 
            activities: ["Cell structure", "Genetics", "Ecosystems"],
            focus: "Science of life"
          },
          { 
            day: "Thursday", 
            topic: "Earth Science", 
            duration: "1.5 hours", 
            activities: ["Geology", "Climate", "Environmental"],
            focus: "Planetary systems"
          },
          { 
            day: "Friday", 
            topic: "Scientific Method", 
            duration: "1.5 hours", 
            activities: ["Experiments", "Data analysis", "Report writing"],
            focus: "Scientific thinking and inquiry"
          }
        ]
      },
      'Programming': {
        subject: 'Programming',
        description: 'Complete programming curriculum from basics to project development',
        days: [
          { 
            day: "Monday", 
            topic: "Basic Syntax", 
            duration: "2 hours", 
            activities: ["Variables", "Data types", "Simple programs"],
            focus: "Programming fundamentals"
          },
          { 
            day: "Tuesday", 
            topic: "Control Structures", 
            duration: "2 hours", 
            activities: ["Loops", "Conditionals", "Logic exercises"],
            focus: "Program flow and logic"
          },
          { 
            day: "Wednesday", 
            topic: "Functions", 
            duration: "2 hours", 
            activities: ["Parameters", "Return values", "Code organization"],
            focus: "Modular programming"
          },
          { 
            day: "Thursday", 
            topic: "Data Structures", 
            duration: "2 hours", 
            activities: ["Arrays", "Objects", "Algorithms"],
            focus: "Data organization"
          },
          { 
            day: "Friday", 
            topic: "Projects", 
            duration: "2 hours", 
            activities: ["Build app", "Debugging", "Documentation"],
            focus: "Real-world application"
          }
        ]
      }
    };

    return studyPlans[subject] || {
      subject: subject,
      description: `Customized study plan for ${subject}`,
      days: [
        { 
          day: "Day 1", 
          topic: "Introduction & Basics", 
          duration: "2 hours", 
          activities: ["Fundamental concepts", "Basic exercises", "Key terminology"],
          focus: "Foundation building"
        },
        { 
          day: "Day 2", 
          topic: "Core Principles", 
          duration: "2 hours", 
          activities: ["Main theories", "Practice problems", "Concept applications"],
          focus: "Deep understanding"
        },
        { 
          day: "Day 3", 
          topic: "Application", 
          duration: "2 hours", 
          activities: ["Real examples", "Case studies", "Problem solving"],
          focus: "Practical implementation"
        },
        { 
          day: "Day 4", 
          topic: "Advanced Topics", 
          duration: "2 hours", 
          activities: ["Complex concepts", "Challenging work", "Critical analysis"],
          focus: "Mastery development"
        },
        { 
          day: "Day 5", 
          topic: "Review & Mastery", 
          duration: "1.5 hours", 
          activities: ["Comprehensive review", "Final assessment", "Progress evaluation"],
          focus: "Confidence and completion"
        }
      ]
    };
  }

  getFallbackQuiz(topic) {
    const quizTemplates = {
      'Mathematics': [
        {
          question: "What is the quadratic formula used for?",
          options: [
            "Solving quadratic equations",
            "Calculating areas of circles",
            "Finding derivatives of functions", 
            "Statistical analysis of data"
          ],
          correctAnswer: 0,
          explanation: "The quadratic formula (x = [-b ± √(b²-4ac)] / 2a) is specifically designed to find the roots of quadratic equations in the form ax² + bx + c = 0."
        },
        {
          question: "What does the Pythagorean theorem describe?",
          options: [
            "Relationship between sides of a right triangle",
            "Circumference of a circle",
            "Area of a rectangle",
            "Volume of a sphere"
          ],
          correctAnswer: 0,
          explanation: "The Pythagorean theorem states that in a right triangle, the square of the hypotenuse equals the sum of the squares of the other two sides: a² + b² = c²."
        },
        {
          question: "What is the derivative of x²?",
          options: ["2x", "x", "2", "x²"],
          correctAnswer: 0,
          explanation: "Using the power rule for derivatives, the derivative of xⁿ is n*xⁿ⁻¹. So for x², it's 2*x¹ = 2x."
        }
      ],
      'Science': [
        {
          question: "What is the basic unit of life?",
          options: ["Cell", "Atom", "Molecule", "Organ"],
          correctAnswer: 0,
          explanation: "Cells are the fundamental building blocks of all living organisms. They are the smallest units that can carry out all life processes."
        },
        {
          question: "What process do plants use to make food?",
          options: ["Photosynthesis", "Respiration", "Digestion", "Fermentation"],
          correctAnswer: 0,
          explanation: "Photosynthesis converts light energy, water, and carbon dioxide into chemical energy (glucose) and oxygen using chlorophyll in plant cells."
        },
        {
          question: "What is Newton's First Law of Motion?",
          options: [
            "An object at rest stays at rest unless acted upon",
            "Force equals mass times acceleration",
            "For every action there is an equal reaction",
            "Energy cannot be created or destroyed"
          ],
          correctAnswer: 0,
          explanation: "Newton's First Law, also called the Law of Inertia, states that an object will remain at rest or in uniform motion unless acted upon by an external force."
        }
      ],
      'Programming': [
        {
          question: "What is a variable in programming?",
          options: [
            "A container for storing data values",
            "A type of function",
            "A programming language",
            "An error message"
          ],
          correctAnswer: 0,
          explanation: "Variables are named storage locations in memory that hold data values which can be changed during program execution."
        },
        {
          question: "What does 'HTML' stand for?",
          options: [
            "HyperText Markup Language",
            "High-Level Machine Language", 
            "Hyper Transfer Markup Language",
            "High Tech Modern Language"
          ],
          correctAnswer: 0,
          explanation: "HTML is the standard markup language for creating web pages and web applications. It structures content on the web."
        },
        {
          question: "What is a function in programming?",
          options: [
            "A reusable block of code that performs a task",
            "A type of variable",
            "A programming error",
            "A data storage method"
          ],
          correctAnswer: 0,
          explanation: "Functions are self-contained blocks of code that perform specific tasks. They help organize code, reduce repetition, and make programs easier to maintain."
        }
      ]
    };

    return quizTemplates[topic] || [
      {
        question: `What is the most important aspect of studying ${topic}?`,
        options: [
          "Understanding fundamental concepts thoroughly",
          "Memorizing all facts and formulas",
          "Speed reading through materials",
          "Avoiding practice problems"
        ],
        correctAnswer: 0,
        explanation: "Building strong foundational understanding is crucial for mastering any subject. Concepts provide the framework that makes memorization meaningful and application possible."
      },
      {
        question: `How can you effectively learn ${topic}?`,
        options: [
          "Regular practice with spaced repetition",
          "Cramming all material the night before exams",
          "Only reading theory without practice",
          "Skipping basic concepts"
        ],
        correctAnswer: 0,
        explanation: "Spaced repetition with regular practice helps transfer knowledge to long-term memory. This approach is scientifically proven to be more effective than cramming."
      },
      {
        question: `What study technique works best for ${topic}?`,
        options: [
          "Active recall and self-testing",
          "Passive reading multiple times",
          "Highlighting without review",
          "Memorizing without understanding"
        ],
        correctAnswer: 0,
        explanation: "Active recall forces your brain to retrieve information, strengthening neural pathways and improving long-term retention compared to passive review methods."
      }
    ];
  }

  // Reset chat history (simple implementation for local mode)
  resetChat() {
    console.log('Chat history reset');
  }
}

export const geminiService = new GeminiService();
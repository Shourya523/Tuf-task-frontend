"use client";

import React, { useState, useEffect, useRef } from 'react';
import styles from './Calendar.module.css';
import { motion, AnimatePresence } from 'framer-motion';

interface DateRange {
  start: Date | null;
  end: Date | null;
}

interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

const QUOTES = [
  "The magic in new beginnings is truly the most powerful of them all.",
  "Do what you can, with what you have, where you are.",
  "It does not matter how slowly you go as long as you do not stop.",
  "The only way to do great work is to love what you do.",
  "Believe you can and you're halfway there.",
  "Everything you've ever wanted is on the other side of fear.",
  "Success is not final, failure is not fatal: it is the courage to continue that counts.",
  "Act as if what you do makes a difference. It does.",
  "You are never too old to set another goal or to dream a new dream.",
  "What you get by achieving your goals is not as important as what you become.",
  "It always seems impossible until it's done.",
  "Your time is limited, so don't waste it living someone else's life."
];

const HOLIDAYS: Record<string, string> = {
  "01-01": "New Year's Day",
  "02-14": "Valentine's Day",
  "03-17": "St. Patrick's Day",
  "04-01": "April Fools",
  "05-05": "Cinco de Mayo",
  "07-04": "Independence Day",
  "10-31": "Halloween",
  "11-11": "Veterans Day",
  "12-25": "Christmas Day",
  "12-31": "New Year's Eve"
};

const DAYS_OF_WEEK = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedRange, setSelectedRange] = useState<DateRange>({ start: null, end: null });
  const [hoverDate, setHoverDate] = useState<Date | null>(null);
  
  const [notes, setNotes] = useState<string>("");
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodoInput, setNewTodoInput] = useState("");
  
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [datesWithNotes, setDatesWithNotes] = useState<Record<string, boolean>>({});
  const [flipDirection, setFlipDirection] = useState<'forward' | 'backward' | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme === 'dark' || (!storedTheme && prefersDark)) {
      setIsDarkMode(true);
      document.documentElement.setAttribute('data-theme', 'dark');
    }
    
    scanForNotes();
  }, []);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg(null);
    }, 3000);
  };

  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme ? 'dark' : 'light');
    localStorage.setItem('theme', newTheme ? 'dark' : 'light');
  };

  const scanForNotes = () => {
    const notesMap: Record<string, boolean> = {};
    for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('notes-') && !k.startsWith('todos-')) {
            const val = localStorage.getItem(k);
            if (val && val.trim().length > 0) {
               notesMap[k] = true;
            }
        }
    }
    setDatesWithNotes(notesMap);
  };

  const executeFlip = (direction: 'forward' | 'backward') => {
    if (flipDirection) return; 
    setFlipDirection(direction);
    
    setTimeout(() => {
        if (direction === 'forward') {
            setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
        } else {
            setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
        }
    }, 250);
    
    setTimeout(() => {
        setFlipDirection(null);
    }, 500);
  };

  const nextMonth = () => executeFlip('forward');
  const prevMonth = () => executeFlip('backward');

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedRange({ start: null, end: null });
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  let firstDayOfMonth = new Date(year, month, 1).getDay() - 1;
  if(firstDayOfMonth === -1) firstDayOfMonth = 6; 
  
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDaysCount = new Date(year, month, 0).getDate();
  const emptyDays = Array.from({ length: firstDayOfMonth }, (_, i) => {
     return new Date(year, month - 1, prevMonthDaysCount - firstDayOfMonth + i + 1);
  });

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1));
  const remainingCells = 42 - (emptyDays.length + daysArray.length);
  const nextEmptyDays = Array.from({length: remainingCells}, (_, i) => new Date(year, month + 1, i + 1));
  const calendarGrid = [...emptyDays, ...daysArray, ...nextEmptyDays];

  const getNotesKey = (range: DateRange, monthDate: Date) => {
    if (range.start && range.end) {
      return `notes-${range.start.toISOString().split('T')[0]}-to-${range.end.toISOString().split('T')[0]}`;
    } else if (range.start) {
      return `notes-${range.start.toISOString().split('T')[0]}`;
    }
    return `notes-month-${monthDate.getFullYear()}-${monthDate.getMonth()}`;
  };

  useEffect(() => {
    const key = getNotesKey(selectedRange, currentDate);
    const savedNotes = localStorage.getItem(key);
    setNotes(savedNotes || "");

    const todoKey = `todos-${key}`;
    const savedTodos = localStorage.getItem(todoKey);
    if (savedTodos) {
      try {
        setTodos(JSON.parse(savedTodos));
      } catch (e) {
        setTodos([]);
      }
    } else {
      setTodos([]);
    }
  }, [selectedRange, currentDate]);

  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newNotes = e.target.value;
    setNotes(newNotes);
    const key = getNotesKey(selectedRange, currentDate);
    if (newNotes.trim() === '') {
        localStorage.removeItem(key);
    } else {
        localStorage.setItem(key, newNotes);
    }
    scanForNotes(); 
  };

  const clearNotes = () => {
    setNotes("");
    const key = getNotesKey(selectedRange, currentDate);
    localStorage.removeItem(key);
    const todoKey = `todos-${key}`;
    localStorage.removeItem(todoKey);
    setTodos([]);
    scanForNotes();
    triggerToast("Notes and Tasks cleared successfully.");
  };

  const saveTodosList = (updatedTodos: Todo[]) => {
    setTodos(updatedTodos);
    const key = getNotesKey(selectedRange, currentDate);
    const todoKey = `todos-${key}`;
    localStorage.setItem(todoKey, JSON.stringify(updatedTodos));
  };

  const isSameDay = (d1: Date, d2: Date) => {
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
  };

  const handleDayClick = (day: Date) => {
    if (!selectedRange.start || (selectedRange.start && selectedRange.end)) {
      setSelectedRange({ start: day, end: null });
    } else if (selectedRange.start && !selectedRange.end) {
      if (day < selectedRange.start) {
        setSelectedRange({ start: day, end: selectedRange.start });
      } else {
        setSelectedRange({ start: selectedRange.start, end: day });
      }
    }
  };

  const handleDayHover = (day: Date) => {
    if (selectedRange.start && !selectedRange.end) {
      setHoverDate(day);
    } else {
      setHoverDate(null);
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>, day: Date) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleDayClick(day);
    }
  };

  const dayHasNotes = (day: Date) => {
     const k = `notes-${day.toISOString().split('T')[0]}`;
     return !!datesWithNotes[k];
  };

  const getHoliday = (day: Date) => {
     const code = `${(day.getMonth()+1).toString().padStart(2,'0')}-${day.getDate().toString().padStart(2,'0')}`;
     return HOLIDAYS[code];
  };

  const getDayClasses = (day: Date) => {
    let classes = [styles.dayCellWrapper];
    if (day.getMonth() !== currentDate.getMonth()) classes.push(styles.empty);
    
    const { start, end } = selectedRange;
    if (start && isSameDay(day, start)) classes.push(styles.selectedStart);
    if (end && isSameDay(day, end)) classes.push(styles.selectedEnd);
    if (start && end && day > start && day < end) classes.push(styles.inRange);

    if (start && !end && hoverDate && hoverDate !== start) {
      const min = start < hoverDate ? start : hoverDate;
      const max = start > hoverDate ? start : hoverDate;
      if (day > min && day < max) classes.push(styles.inRange);
      if (isSameDay(day, hoverDate)) {
        if (hoverDate > start) classes.push(styles.selectedEnd, styles.inRange);
        else classes.push(styles.selectedStart, styles.inRange);
      }
    }
    return classes.join(' ');
  };

  const getSeasonalImage = (m: number) => {
    if (m === 11 || m === 0 || m === 1) return `url('/hero.png')`; 
    if (m >= 2 && m <= 4) return `url('/spring.png')`; 
    if (m >= 5 && m <= 7) return `url('/summer.png')`; 
    return `url('/autumn.png')`; 
  };

  const exportData = () => {
    const data: Record<string, string | null> = {};
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith('notes-') || key.startsWith('todos-'))) {
            data[key] = localStorage.getItem(key);
        }
    }
    const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `calendar-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    triggerToast("Calendar Data Exported!");
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        Object.keys(data).forEach(key => {
            localStorage.setItem(key, data[key]);
        });
        triggerToast("Backup data restored!");
        setTimeout(() => window.location.reload(), 1500);
      } catch (err) {
        alert("Invalid backup file.");
      }
    };
    reader.readAsText(file);
  };

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const isCurrentMonth = currentDate.getMonth() === new Date().getMonth() && currentDate.getFullYear() === new Date().getFullYear();

  const completedTodos = todos.filter(t => t.completed).length;
  const progressPercent = todos.length > 0 ? (completedTodos / todos.length) * 100 : 0;

  return (
    <div className={styles.calendarContainer}>
      
      <AnimatePresence>
         {toastMsg && (
           <motion.div 
             initial={{ opacity: 0, y: 50, scale: 0.9 }}
             animate={{ opacity: 1, y: 0, scale: 1 }}
             exit={{ opacity: 0, y: 20, scale: 0.9 }}
             className={styles.toastWrapper}
           >
              {toastMsg}
           </motion.div>
         )}
      </AnimatePresence>

      <div className={styles.spiralRow}></div>

      <div className={styles.heroClipContainer}>
         <div 
           className={styles.heroImage}
           style={{ backgroundImage: getSeasonalImage(month) }}
         ></div>

         <motion.div 
           className={styles.quoteOverlay}
           initial={{ opacity: 0, x: -20 }}
           animate={{ opacity: 1, x: 0 }}
           transition={{ delay: 0.2 }}
         >
             <span className={styles.quoteHeader}>Quote of the Month</span>
             <p>"{QUOTES[currentDate.getMonth()]}"</p>
         </motion.div>

         <div className={styles.heroOverlay}>
             <h3 className={styles.heroYear}>{currentDate.getFullYear()}</h3>
             <h2 className={styles.heroMonth}>{monthNames[currentDate.getMonth()]}</h2>
         </div>
      </div>

      <button 
         onClick={toggleTheme} 
         className={styles.themeToggle} 
         aria-label="Toggle Theme"
      >
        {isDarkMode ? '🌙' : '☀️'}
      </button>

      <div 
         className={`${styles.lowerSection} ${flipDirection === 'forward' ? styles.flipForward : ''} ${flipDirection === 'backward' ? styles.flipBackward : ''}`}
      >
         
         <div className={styles.notesPanel}>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div className={styles.notesTitle} style={{ margin: 0 }}>Notes</div>
                {!isCurrentMonth && (
                   <button onClick={goToToday} className={styles.jumpTodayBtn}>
                      Return to Today
                   </button>
                )}
             </div>
             
             <textarea 
               className={`${styles.notesTextArea} ${styles.handwritingText}`}
               value={notes}
               onChange={handleNotesChange}
               placeholder="Write your notes here..."
             />
             
             <div className={styles.todosSection}>
                <div className={styles.todosSectionTitle}>Tasks Array</div>
                
                <div className={styles.progressBarContainer}>
                   <div 
                     className={styles.progressBarFill} 
                     style={{ width: `${progressPercent}%` }} 
                   />
                </div>

                <form 
                  className={styles.todoForm} 
                  onSubmit={(e) => { 
                    e.preventDefault(); 
                    if(!newTodoInput.trim()) return;
                    saveTodosList([...todos, { id: Date.now().toString(), text: newTodoInput, completed: false }]);
                    setNewTodoInput("");
                  }}
                >
                   <input 
                      className={`${styles.todoInput} ${styles.handwritingText}`} 
                      value={newTodoInput}
                      onChange={(e) => setNewTodoInput(e.target.value)}
                      placeholder="Add a new task..."
                   />
                   <button type="submit" className={styles.addTodoBtn}>Add</button>
                </form>

                <div className={styles.todoList}>
                   <AnimatePresence>
                      {todos.map(todo => (
                         <motion.div 
                            key={todo.id} 
                            initial={{ opacity: 0, height: 0, scale: 0.95 }}
                            animate={{ opacity: 1, height: 'auto', scale: 1 }}
                            exit={{ opacity: 0, height: 0, scale: 0.95, overflow: 'hidden' }}
                            layout
                            className={styles.todoItem}
                         >
                            <input 
                               type="checkbox" 
                               checked={todo.completed} 
                               onChange={() => {
                                  saveTodosList(todos.map(t => t.id === todo.id ? {...t, completed: !t.completed} : t));
                               }}
                               className={styles.todoCheckbox}
                            />
                            <span 
                               className={`${styles.todoText} ${styles.handwritingText} ${todo.completed ? styles.completed : ''}`}
                               onClick={() => {
                                  saveTodosList(todos.map(t => t.id === todo.id ? {...t, completed: !t.completed} : t));
                               }}
                            >
                               {todo.text}
                            </span>
                            <button 
                               className={styles.deleteTodoBtn}
                               onClick={() => saveTodosList(todos.filter(t => t.id !== todo.id))}
                            >
                               X
                            </button>
                         </motion.div>
                      ))}
                   </AnimatePresence>
                </div>
             </div>

             {notes.length > 0 && <button onClick={clearNotes} className={styles.clearNotesBtn}>Clear Notes</button>}
             
             <div className={styles.sysBtnGroup}>
                <button onClick={exportData} className={styles.sysBtn}>Backup Data</button>
                <button onClick={() => fileInputRef.current?.click()} className={styles.sysBtn}>Import Data</button>
                <input 
                   type="file" 
                   accept=".json" 
                   ref={fileInputRef} 
                   onChange={importData} 
                   style={{ display: 'none' }} 
                />
             </div>
         </div>

         <div className={styles.gridPanel}>
             <div className={styles.gridHeaderControls}>
                 <div className={styles.btnGroup}>
                    <button className={styles.navBtn} onClick={prevMonth}>{"<"}</button>
                    <button className={styles.navBtn} onClick={nextMonth}>{">"}</button>
                 </div>
             </div>

             <div className={styles.grid}>
                 {DAYS_OF_WEEK.map(day => (
                   <div key={day} className={styles.dayLabel}>{day}</div>
                 ))}
                 {calendarGrid.map((day, index) => {
                   const holiday = getHoliday(day);
                   const isActualToday = isSameDay(day, new Date());
                   
                   return (
                     <div 
                       key={index} 
                       className={`${getDayClasses(day)} ${isActualToday ? styles.actualToday : ''}`}
                       onClick={() => handleDayClick(day)}
                       onMouseEnter={() => handleDayHover(day)}
                       onKeyDown={(e) => handleKeyDown(e, day)}
                       tabIndex={0}
                       aria-label={holiday ? `${day.toDateString()}, Holiday: ${holiday}` : day.toDateString()}
                       style={isActualToday ? { border: '2px solid hsl(var(--primary))' } : undefined}
                     >
                       <div className={styles.dayCellNumber}>{day.getDate()}</div>
                       {dayHasNotes(day) && <div className={styles.hasNotesIndicator}></div>}
                       {holiday && (
                          <>
                            <div className={styles.holidayDot}></div>
                            <div className={styles.tooltip}>{holiday}</div>
                          </>
                       )}
                     </div>
                   );
                 })}
             </div>
         </div>

      </div>

    </div>
  );
}

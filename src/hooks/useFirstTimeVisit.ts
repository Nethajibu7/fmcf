import { useState, useEffect } from 'react';

export const useFirstTimeVisit = (key: string) => {
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkFirstTime = () => {
      const hasVisited = localStorage.getItem(`visited_${key}`);
      
      if (!hasVisited) {
        setIsFirstTime(true);
        localStorage.setItem(`visited_${key}`, 'true');
      } else {
        setIsFirstTime(false);
      }
      
      setIsChecking(false);
    };

    checkFirstTime();
  }, [key]);

  const markAsVisited = () => {
    localStorage.setItem(`visited_${key}`, 'true');
    setIsFirstTime(false);
  };

  return { isFirstTime, isChecking, markAsVisited };
};
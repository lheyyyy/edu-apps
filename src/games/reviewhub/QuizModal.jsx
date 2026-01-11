import React, { useState, useEffect } from "react";
import "./QuizModal.css";

const QuizModal = ({ quizData, visible, onClose, onFinish }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const questions = Array.isArray(quizData?.questions) ? quizData.questions : [];
  const question = questions[currentIndex];

  // Calculate progress percentage
  const progress = questions.length > 0 
    ? ((currentIndex) / questions.length) * 100 
    : 0;

  useEffect(() => {
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setFinished(false);
  }, [quizData, visible]); // Added visible to reset when reopening

  if (!visible) return null;

  if (!question && !finished) {
    return (
      <div className="quiz-modal-overlay">
        <div className="quiz-modal">
          <h2>No questions available.</h2>
          <button className="close-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    );
  }

  const handleSelect = (choice) => {
    setSelectedAnswer(choice);
  };

  const handleNext = () => {
    if (!selectedAnswer) return;

    const isCorrect = selectedAnswer === question.answer;
    const updatedScore = isCorrect ? score + 1 : score;

    if (currentIndex + 1 === questions.length) {
      setScore(updatedScore);
      setFinished(true);
      if (onFinish) onFinish(updatedScore, questions.length);
      return;
    }

    setScore(updatedScore);
    setCurrentIndex((prev) => prev + 1);
    setSelectedAnswer(null);
  };

  return (
    <div className="quiz-modal-overlay">
      <div className="quiz-modal">
        {!finished ? (
          <>
            {/* Header & Progress Bar only shows while answering */}
            <div className="quiz-header">
              <div className="quiz-info">
                <span>Question {currentIndex + 1} of {questions.length}</span>
              </div>
              <div className="quiz-progress-container">
                <div 
                  className="quiz-progress-bar" 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>

            <p className="quiz-question-text">{question.question}</p>

            <div className="quiz-options">
              {Object.entries(question.choices || {}).map(([key, value]) => (
                <button
                  key={key}
                  className={`quiz-option-btn ${selectedAnswer === key ? "selected" : ""}`}
                  onClick={() => handleSelect(key)}
                >
                  <span className="option-label">{key}</span>
                  <span className="option-text">{value}</span>
                </button>
              ))}
            </div>

            <div className="quiz-footer">
              <button
                className={`next-btn ${!selectedAnswer ? "disabled-btn" : ""}`}
                disabled={!selectedAnswer}
                onClick={handleNext}
              >
                {currentIndex + 1 === questions.length ? "Finish Quiz" : "Next Question"}
              </button>
              <button className="close-btn" onClick={onClose}>Exit Quiz</button>
            </div>
          </>
        ) : (
          /* Results state: Header and Progress Bar are removed from here */
          <div className="quiz-results">
            <div className="result-icon">🏆</div>
            <h2>Quiz Completed!</h2>
            <p className="score-text">
              You scored <strong>{score}</strong> / {questions.length}
            </p>
            <button className="next-btn" onClick={onClose}>Return to Course</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizModal;
import { useState, useEffect } from 'react'
import VRScene from './components/VRScene'
import './App.css'

function App() {
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [highScore, setHighScore] = useState(0)
  const [resetKey, setResetKey] = useState(0)
  const [activePowerUp, setActivePowerUp] = useState(null)
  const [powerUpTimeLeft, setPowerUpTimeLeft] = useState(0)
  const [level, setLevel] = useState(1)
  const [hits, setHits] = useState(0)

  // Load high score from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('vrGameHighScore')
    if (saved) {
      const parsed = parseInt(saved)
      setHighScore(isNaN(parsed) ? 0 : parsed)
    }
  }, [])

  // Save high score
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score)
      localStorage.setItem('vrGameHighScore', score.toString())
    }
  }, [score, highScore])

  // Handle score with combo system
  const handleScoreIncrease = (points, targetType) => {
    // Ensure points is a valid number
    const validPoints = typeof points === 'number' && !isNaN(points) ? points : 5
    const validCombo = typeof combo === 'number' && !isNaN(combo) ? combo : 0
    
    const comboMultiplier = Math.max(1, validCombo * 0.5)
    const finalPoints = activePowerUp === 'bonus' ? validPoints * 2 : validPoints
    const totalPoints = Math.round(finalPoints * comboMultiplier)
    
    console.log('Score update:', { validPoints, validCombo, comboMultiplier, finalPoints, totalPoints })
    
    setScore(prev => {
      const currentScore = typeof prev === 'number' && !isNaN(prev) ? prev : 0
      return currentScore + totalPoints
    })
    setCombo(prev => {
      const currentCombo = typeof prev === 'number' && !isNaN(prev) ? prev : 0
      return currentCombo + 1
    })
    setHits(prev => {
      const currentHits = typeof prev === 'number' && !isNaN(prev) ? prev : 0
      const newHits = currentHits + 1
      // Level progression - every 10 hits
      if (newHits % 10 === 0) {
        setLevel(levelPrev => levelPrev + 1)
      }
      return newHits
    })
    
    // Reset combo after delay
    setTimeout(() => {
      setCombo(0)
    }, 3000)
  }

  // Handle power-up collection
  const handlePowerUpCollect = (powerUpType) => {
    setActivePowerUp(powerUpType)
    setPowerUpTimeLeft(10) // 10 seconds duration
    
    // Countdown timer
    const timer = setInterval(() => {
      setPowerUpTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer)
          setActivePowerUp(null)
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  // Reset game state
  const handleReset = () => {
    setScore(0)
    setCombo(0)
    setLevel(1)
    setHits(0)
    setActivePowerUp(null)
    setPowerUpTimeLeft(0)
    setResetKey(prev => prev + 1)
  }

  // Format score display
  const formatScore = (num) => {
    const validNum = typeof num === 'number' && !isNaN(num) ? num : 0
    return validNum.toLocaleString()
  }

  return (
    <div className="app">
      {/* Enhanced Score overlay UI */}
      <div className="ui-overlay">
        <h1>🎮 Hit the Cube VR 🎯</h1>
        
        {/* Score displays */}
        <div className="score-container">
          <div className="score-display main-score">
            <h2>Score: {formatScore(score)}</h2>
          </div>
          
          <div className="score-display combo-score">
            <h3>Combo x{combo}</h3>
          </div>
          
          <div className="score-display high-score">
            <h4>🏆 {formatScore(highScore)}</h4>
          </div>
        </div>

        {/* Level and power-up display */}
        <div className="game-stats">
          <div className="level-display">
            <span>Level {level}</span>
          </div>
          
          {activePowerUp && (
            <div className="power-up-display">
              <span>⚡ {activePowerUp} - {powerUpTimeLeft}s</span>
            </div>
          )}
        </div>
        
        <button className="reset-button" onClick={handleReset}>
          🔄 Reset Game
        </button>
        
        <div className="instructions">
          <p>🎯 Hit targets for points!</p>
          <p>⚡ Collect power-ups for bonuses!</p>
          <p>🔥 Build combos for multipliers!</p>
        </div>
      </div>
      
      {/* Enhanced VR Scene */}
      <VRScene 
        key={resetKey}
        onScoreIncrease={handleScoreIncrease}
        onPowerUpCollect={handlePowerUpCollect}
        level={level}
        activePowerUp={activePowerUp}
      />
    </div>
  )
}

export default App

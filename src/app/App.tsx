import React from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { GameProvider } from '../context/GameContext'
import { HomeScreen } from '../screens/HomeScreen'
import { ModeSelectScreen } from '../screens/ModeSelectScreen'
import { GameplayScreen } from '../screens/GameplayScreen'
import { CardLibraryScreen } from '../screens/CardLibraryScreen'
import { TeacherModeScreen } from '../screens/TeacherModeScreen'
import { ProjectorModeScreen } from '../screens/ProjectorModeScreen'
import { RulesScreen } from '../screens/RulesScreen'
import { SavedSessionsScreen } from '../screens/SavedSessionsScreen'

export function App() {
  return (
    <HashRouter>
      <GameProvider>
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/modes" element={<ModeSelectScreen />} />
          <Route path="/play" element={<GameplayScreen />} />
          <Route path="/library" element={<CardLibraryScreen />} />
          <Route path="/teacher" element={<TeacherModeScreen />} />
          <Route path="/sessions" element={<SavedSessionsScreen />} />
          <Route path="/projector" element={<ProjectorModeScreen />} />
          <Route path="/rules" element={<RulesScreen />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </GameProvider>
    </HashRouter>
  )
}

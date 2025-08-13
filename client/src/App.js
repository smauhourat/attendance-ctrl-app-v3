import React, { useState, useEffect, useCallback } from 'react';
import EventList from './components/EventList';
import AttendanceList from './components/AttendanceList';
import SyncStatus from './components/SyncStatus';
import { getEvents } from './services/gateway';
import { checkAndSync, syncAllData } from './services/sync';
import { useNetworkStatus } from './hooks/useNetworkStatus';
import './styles/App.css';

function App() {
  const [events, setEvents] = useState([]);
  const [refreshAttendees, setRefreshAttendees] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [lastSync, setLastSync] = useState(null);
  const [lastSyncStatus, setLastSyncStatus] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  
  const { isOnline, isApiOnline } = useNetworkStatus();

  // Función principal para actualizar eventos
  const refreshEvents = useCallback(async () => {
    try {
      setIsSyncing(true);
      const eventsData = await getEvents();
      setEvents(eventsData);
      setRefreshAttendees(prev => prev + 1);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  // Función para sincronizar datos pendientes
  // const syncData = useCallback(async () => {
  //   try {
  //     const syncResult = await checkAndSync();
  //     if (syncResult.success && syncResult.count > 0) {
  //       console.log(`Sincronizados ${syncResult.count} registros`);
  //     }
  //     setLastSync(new Date());
  //     return syncResult;
  //   } catch (error) {
  //     console.error('Error syncing data:', error);
  //     return { success: false, count: 0 };
  //   }
  // }, []);

  // Función completa de carga: sync + refresh
  const loadAndSync = useCallback(async () => {
    setIsSyncing(true);
    try {
      await syncAllData();
      await refreshEvents();
      setLastSync(new Date());
      setLastSyncStatus(true);
    } catch (error) {
      console.error('Error during load and sync:', error);
      setLastSyncStatus(false);
    } finally {
      setIsSyncing(false);
    }
  }, [refreshEvents]);


  // Cargar datos inicial y cuando cambia el estado de red
  useEffect(() => {
    console.log(`Network status changed: ${isOnline ? 'online' : 'offline'}`);
    loadAndSync();
  }, [isOnline, isApiOnline, loadAndSync]);

  // Sincronización periódica cuando está online
  useEffect(() => {
    if (!isOnline || !isApiOnline) return;

    const interval = setInterval(() => {
      console.log('Periodic sync triggered');
      loadAndSync();
    }, 10 * 1000); // Cada 10 segundos
    //}, 60 * 1000); // Cada 1 minuto

    return () => clearInterval(interval);
  }, [isOnline, isApiOnline, loadAndSync]);


  // ************* Handlers *************

  const handleEventSelect = (event) => {
    setSelectedEvent(event);
    console.log('Selected event:', event);
  };

  return (
    <div className="app">
      <header>
        <h1>Control de Asistencia</h1>
        <SyncStatus isOnline={isOnline && isApiOnline} lastSync={lastSync} isSyncing={isSyncing} lastSyncStatus={lastSyncStatus} />
      </header>

      <main>
        {selectedEvent ? (
          <AttendanceList 
            event={selectedEvent}
            refreshAttendees={refreshAttendees}
            onBack={() => setSelectedEvent(null)}
          />
        ) : (
        <EventList
          events={events}
          onEventSelect={handleEventSelect}
        />
        )}
      </main>
    </div>
  );
}

export default App;
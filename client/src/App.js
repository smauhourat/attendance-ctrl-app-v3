import React, { useState, useEffect, useCallback } from 'react';
import EventList from './components/EventList';
import AttendanceList from './components/AttendanceList';
import SyncStatus from './components/SyncStatus';
import { getEvents } from './services/gateway';
import { checkAndSync, syncAllData } from './services/sync';
import { useNetworkStatus } from './hooks/useNetworkStatus';
import './styles/App.css';
import { produce } from 'immer';

function App() {
  const [events, setEvents] = useState([]);
  const [refreshAttendees, setRefreshAttendees] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [lastSync, setLastSync] = useState(null);
  const [lastSyncStatus, setLastSyncStatus] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  
  const { isOnline, isApiOnline } = useNetworkStatus();


  const actualizarEventos = (nuevosEventos) => {
    setEvents((prevEventos) => {
      // Paso 1: Mapa de eventos existentes para acceso rápido por ID
      const eventosPreviosMap = new Map(prevEventos.map(evento => [evento._id, evento]));

      // Paso 2: Procesar nuevos eventos
      const eventosActualizados = nuevosEventos.map(nuevoEvento => {
        const eventoExistente = eventosPreviosMap.get(nuevoEvento._id);

        if (eventoExistente) {
          // Merge inteligente: Conservar attendees existentes pero actualizar otras propiedades
          return {
            ...eventoExistente,       // Mantener attendees y propiedades no modificadas
            ...nuevoEvento,           // Sobrescribir propiedades actualizadas
            attendees: eventoExistente.attendees.map(attendee => {
              // Preservar cambios locales en `attended` si existen
              const nuevoAttendee = nuevoEvento.attendees.find(a => a._id === attendee._id);
              return nuevoAttendee ? { ...attendee, ...nuevoAttendee } : attendee;
            })
          };
        }
        // Evento nuevo: agregarlo tal cual
        return nuevoEvento;
      });

      return eventosActualizados;
    });
  };

  // const actualizarEventos = (nuevosEventos) => {
  //   setEvents(produce((draft) => {
  //     nuevosEventos.forEach(nuevoEvento => {
  //       const index = draft.findIndex(e => e._id === nuevoEvento._id);

  //       if (index >= 0) {
  //         // Actualizar propiedades del evento excepto attendees
  //         draft[index] = {
  //           ...draft[index],
  //           ...nuevoEvento,
  //           attendees: draft[index].attendees.map(attendee => {
  //             const nuevoAttendee = nuevoEvento.attendees.find(a => a._id === attendee._id);
  //             return nuevoAttendee ? { ...attendee, ...nuevoAttendee } : attendee;
  //           })
  //         };
  //       } else {
  //         // Agregar evento nuevo
  //         draft.push(nuevoEvento);
  //       }
  //     });

  //     // Opcional: Eliminar eventos que ya no están en la respuesta (si es necesario)
  //     const nuevosIds = nuevosEventos.map(e => e._id);
  //     return draft.filter(evento => nuevosIds.includes(evento._id));
  //   }));
  // };

  // Función principal para actualizar eventos
  const refreshEvents = useCallback(async () => {
    try {
      setIsSyncing(true);
      const eventsData = await getEvents();
      //setEvents(eventsData);
      actualizarEventos(eventsData)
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
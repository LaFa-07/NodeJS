/*
1. Recupera tutti i droni con GET /drones
2. Filtra i droni che hanno almeno una di queste condizioni:
– battery minore di 30
– status uguale a &quot;maintenance&quot;
– L’array maintenance.issues contiene almeno un elemento
3. Per ogni drone critico, costruisci un oggetto con:
– id (stringa)
– battery (numero)
– status (stringa)
– issuesCount (numero di elementi in maintenance.issues)
4. Ritorna array di questi oggetti, ordinato per battery dal più basso al più alto
---------------------------------------------------------------------------------------------------
Requisiti
1. Recupera tutte le consegne con GET /deliveries
2. Per ogni consegna, leggi destination.zone
3. Conta quante consegne ci sono per ogni zona

Front End Dev - Compiti 06/03/2026

4. Ritorna un oggetto con tutte e 5 le zone, anche quelle con 0 consegne
---------------------------------------------------------------------------------------------------
Consegna
Scrivi una funzione async che crea una nuova consegna e verifica che sia stata
effettivamente aggiunta al sistema.
Requisiti
PARTE 1 - Creazione
1. Crea una nuova consegna usando POST /deliveries
2. Consulta la documentazione API per sapere: - Quali campi sono obbligatori nel body -
Che struttura deve avere il JSON - Quali valori sono validi per zone e category
3. Usa questi dati per la consegna: - Indirizzo: scegli tu - Zona: &quot;east&quot; - Peso: 4.2 kg -
Categoria: &quot;electronics&quot; - Priorità: &quot;medium&quot;
4. Salva l’id della consegna appena creata (guarda la risposta del server)
PARTE 2 - Verifica
5. Recupera tutte le consegne con GET /deliveries
6. Cerca nell’array se esiste una consegna con l’id che hai salvato
7. Conta quante consegne totali ci sono ora nel sistema
PARTE 3 - Risultato
8. Ritorna un oggetto con: - created: true se la consegna è stata trovata, false altrimenti -
deliveryId: l’id della consegna creata - totalDeliveries: numero totale di consegne nel
sistema
---------------------------------------------------------------------------------------------------
Consegna
Scrivi una funzione async che genera un report completo del sistema.
Requisiti
1. Recupera droni, consegne e statistiche zone
2. Conta quanti droni ci sono per ogni status
3. Conta quante consegne ci sono per ogni status
4. Trova la zona con più consegne attive
5. Stampa con console.log un report formattato
Esempio output
=== DRONE DELIVERY SYSTEM ===
Droni disponibili: 3
Droni assegnati: 1
Droni in volo: 0
Droni in ricarica: 1
Droni in manutenzione: 1
Consegne pending: 2
Consegne assigned: 1
Consegne in-transit: 0
Consegne completate: 1
Zona più attiva: south (2 consegne attive)
*/

async function getDronesByBattery() {
    let DronesResponse = await fetch('http://localhost:3000/drones');
    let DronesBody =  await DronesResponse.json();

    let DronesArrayOBJ = [];
    for (const drone of DronesBody.drones) {
        if(drone.battery < 30 || drone.status == 'maintenance' || drone.maintenance.issues.length > 0){
            DronesArrayOBJ.push({
                'id':drone.id,
                'battery':drone.battery,
                'status':drone.status,
                'issuesCount':drone.maintenance.issues.length
            });
        }
    }

    DronesArrayOBJ.sort((a, b) => a.battery - b.battery);
    return DronesArrayOBJ;
}

async function getDronesByConsegne() {
    let DronesResponse = await fetch('http://localhost:3000/deliveries');
    let DronesBody = await DronesResponse.json();

    let DronesArrayOBJ = {
        'north':0,
        'east':0,
        'west':0,
        'south':0,
        'central':0,
    };
    
    for (const drone of DronesBody.deliveries) {
        if(drone.destination.zone == 'north'){
            let currentNorthValue = DronesArrayOBJ.north;
            DronesArrayOBJ.north = currentNorthValue + 1;
        }else if(drone.destination.zone == 'south'){
            let currentNorthValue = DronesArrayOBJ.south;
            DronesArrayOBJ.south = currentNorthValue + 1;
        }else if(drone.destination.zone == 'east'){
            let currentNorthValue = DronesArrayOBJ.east;
            DronesArrayOBJ.east = currentNorthValue + 1;
        }else if(drone.destination.zone == 'west'){
            let currentNorthValue = DronesArrayOBJ.west;
            DronesArrayOBJ.west = currentNorthValue + 1;
        }else if(drone.destination.zone == 'central'){
            let currentNorthValue = DronesArrayOBJ.central;
            DronesArrayOBJ.central = currentNorthValue + 1;
        }
    }
    return DronesArrayOBJ;
}

async function PostConsegna() {
    const response = await fetch('http://localhost:3000/deliveries', {
        method: 'POST',
        headers: {'Content-Type' : 'application/json'},
        body: JSON.stringify({
            destination: {
                address : 'via Guerrazzi',
                zone : 'east'
            },
            package: {
                weight : '4.2 Kg',
                category : 'electronics'
            }, 
                priority: 'medium'
        })
    });
    const responseBody = await response.json();
    const responseBodyID = responseBody.delivery.id;

    let InfoPostedDrone = await getPostedDronebyID(responseBodyID);

    let newDrone = {
        created : InfoPostedDrone.created,
        deliveryId : responseBodyID,
        totalDevices : InfoPostedDrone.totalDronesNumber
    };
    return newDrone;
}

async function getPostedDronebyID(newID) {
    let DronesResponse = await fetch('http://localhost:3000/deliveries');
    let DronesBody = await DronesResponse.json();

    let DronesNewNumber = 0;
    let created = false;
    for (const drone of DronesBody.deliveries) {
        if (drone.id == newID) {
            created = true
        }
        DronesNewNumber ++;
    }
    let InfoPostedDrone = {
        created : created,
        totalDronesNumber : DronesNewNumber
    };
    return InfoPostedDrone;
}

async function completeReport(){
    let DronesBody = await (await fetch('http://localhost:3000/drones')).json();
    let DeliveriesBody = await (await fetch('http://localhost:3000/deliveries')).json();
    let ZonesStatsBody = await (await fetch('http://localhost:3000/zones/stats')).json();

    //available, assigned, in-flight, charging, maintenance
    // -- 2 --

        let dronesStatus = {
            'available' : 0,
            'assigned' : 0,
            'in-flight' : 0,
            'charging' : 0,
            'maintenance' : 0
        }
        
        for (const drone of DronesBody.drones) {
            switch (drone.status) {
                case 'available':
                    dronesStatus.available += 1; 
                    break;
                case 'assigned':
                    dronesStatus.assigned += 1; 
                    break;
                case 'in-flight':
                    dronesStatus["in-flight"] += 1; 
                    break;
                case 'charging':
                    dronesStatus.charging += 1; 
                    break;
                case 'maintenance':
                    dronesStatus.maintenance += 1; 
                    break;
                default:
                    break;
            }
        }

    // -- 3 --
    
        // pending, assigned, in-transit, completate
        let consegneStatus = {
            'pending' : 0,
            'assigned' : 0,
            'in-transit' : 0,
            'completate' : 0
        }
        
        for (const drone of DeliveriesBody.deliveries) {
            switch (drone.status) {
                case 'pending':
                    consegneStatus.pending += 1; 
                    break;
                case 'assigned':
                    consegneStatus.assigned += 1; 
                    break;
                case 'in-transit':
                    consegneStatus["in-transit"] += 1; 
                    break;
                case 'completate':
                    consegneStatus.completate += 1; 
                    break;
                default:
                    break;
            }
        }
    // -- 4 --

    let ZonaPiuAttiva = {
        'north':0,
        'east':0,
        'west':0,
        'south':0,
        'central':0,
    };
    
    for (const zones of ZonesStatsBody.zones) {
        if (zones.activeDeliveries) {
            switch (zones.name) {
                case 'north':
                    ZonaPiuAttiva.north += 1;
                    break;
                case 'south':
                    ZonaPiuAttiva.south += 1;
                    break;
                case 'east':
                    ZonaPiuAttiva.east += 1;
                    break;
                case 'west':
                    ZonaPiuAttiva.west += 1;
                    break;
                default:
                    break;
            }
        }
    }

    let BestZone = '';

    if (
        ZonaPiuAttiva.north > ZonaPiuAttiva.south &&
        ZonaPiuAttiva.north > ZonaPiuAttiva.east &&
        ZonaPiuAttiva.north > ZonaPiuAttiva.west &&
        ZonaPiuAttiva.north > ZonaPiuAttiva.central
    ) {
        BestZone = 'north';
    
    } else if (
        ZonaPiuAttiva.south > ZonaPiuAttiva.north &&
        ZonaPiuAttiva.south > ZonaPiuAttiva.east &&
        ZonaPiuAttiva.south > ZonaPiuAttiva.west &&
        ZonaPiuAttiva.south > ZonaPiuAttiva.central
    ) {
        BestZone = 'south';
    
    } else if (
        ZonaPiuAttiva.east > ZonaPiuAttiva.north &&
        ZonaPiuAttiva.east > ZonaPiuAttiva.south &&
        ZonaPiuAttiva.east > ZonaPiuAttiva.west &&
        ZonaPiuAttiva.east > ZonaPiuAttiva.central
    ) {
        BestZone = 'east';
    
    } else if (
        ZonaPiuAttiva.west > ZonaPiuAttiva.north &&
        ZonaPiuAttiva.west > ZonaPiuAttiva.south &&
        ZonaPiuAttiva.west > ZonaPiuAttiva.east &&
        ZonaPiuAttiva.west > ZonaPiuAttiva.central
    ) {
        BestZone = 'west';
    
    } else if (
        ZonaPiuAttiva.central > ZonaPiuAttiva.north &&
        ZonaPiuAttiva.central > ZonaPiuAttiva.south &&
        ZonaPiuAttiva.central > ZonaPiuAttiva.east &&
        ZonaPiuAttiva.central > ZonaPiuAttiva.west
    ) {
        BestZone = 'central';
    
    } else {
        BestZone = 'pareggio tra più zone';
    }
    
    let result = "Droni disponibili: " + dronesStatus.available + "\nDroni assegnati:  " + dronesStatus.assigned + "\nDroni in volo: " + dronesStatus.assigned + "\nDroni in ricarica: " + dronesStatus.charging+ "\nDroni in manutenzione: " + dronesStatus.maintenance + "\nConsegne pending: " + consegneStatus.pending + "\nConsegne assigned: " + consegneStatus.pending + "\nConsegne in-transit: " + consegneStatus['in-transit']+ "\nConsegne completate: " + consegneStatus.completate + "\nZona più attiva: " + BestZone;

    return "Droni disponibili: " + dronesStatus.available + "\nDroni assegnati:  " + dronesStatus.assigned + "\nDroni in volo: " + dronesStatus.assigned + "\nDroni in ricarica: " + dronesStatus.charging+ "\nDroni in manutenzione: " + dronesStatus.maintenance + "\nConsegne pending: " + consegneStatus.pending + "\nConsegne assigned: " + consegneStatus.pending + "\nConsegne in-transit: " + consegneStatus['in-transit']+ "\nConsegne completate: " + consegneStatus.completate + "\nZona più attiva: " + BestZone;;
}
async function print() {

    // Task 1
    let printDronesByBattery = await getDronesByBattery();
    //console.log(printDronesByBattery);

    // Task 2
    let printDronesByConsegne = await getDronesByConsegne();
    //console.log(printDronesByConsegne);

    // Task 3
    let newDrone = await PostConsegna();
    //console.log(newDrone);

    //Task 4

    let finalreport = await completeReport();
    console.log(finalreport);
}

print()

completeReport();



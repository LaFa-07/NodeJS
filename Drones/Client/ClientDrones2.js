/*
TASK 1: Ricarica droni scarichi
Consegna
Scrivi una funzione async che ricarica automaticamente tutti i droni con batteria bassa.
Requisiti
1. Recupera tutti i droni con GET /drones
2. Filtra i droni con battery minore di 40
3. Per ogni drone filtrato, ricarica la batteria di 30 punti usando PUT
/drones/:droneId/battery
4. Per ogni drone ricaricato, salva droneId, batteryPrima e batteryDopo
5. Ritorna array di questi oggetti
Esempio output
[
{ droneId: &quot;D-003&quot;, batteryPrima: 18, batteryDopo: 48 },
{ droneId: &quot;D-006&quot;, batteryPrima: 35, batteryDopo: 65 }
]
Note: - Consulta la documentazione per sapere quale campo serve nel body del PUT -
batteryPrima è il valore letto dal GET iniziale - batteryDopo è il valore che trovi nella
risposta del PUT
----------------------------------------------------------------------------------------------------
TASK 2: Pulizia consegne vecchie
Consegna
Scrivi una funzione async che cancella le consegne pending troppo vecchie.
Requisiti
1. Recupera tutte le consegne con GET /deliveries
2. Filtra le consegne che hanno:
– status === &quot;pending&quot;
– timeline.created più vecchio di 48 ore rispetto al momento attuale
3. Per ogni consegna filtrata, cancellala con DELETE /deliveries/:deliveryId
4. Restituisce il numero totale di consegne cancellate

Esercizi DDN parte 2

Esempio output
Un numero intero che rappresenta quante consegne sono state cancellate
Note: - Per calcolare differenza ore:
(Date.now() - new Date(timeline.created).getTime()) / (1000 * 60 * 60) - 48 ore
= 48 * 60 * 60 * 1000 millisecondi
Leggi la risposta del DELETE per verificare che success === true

----------------------------------------------------------------------------------------------------

TASK 3: Assegnazione automatica zona-compatibile
Consegna
Scrivi una funzione async che assegna droni alle consegne urgenti rispettando la zona
geografica.
Requisiti
1. Recupera tutte le consegne con GET /deliveries
2. Filtra solo quelle con status === &quot;pending&quot;
3. Recupera tutti i droni con GET /drones
4. Per ogni consegna filtrata:
– Cerca un drone con status === &quot;available&quot; E location.zone uguale a
destination.zone della consegna
– Se trovi un drone compatibile, assegnalo con POST
/drones/:droneId/assign
– Se l’assegnazione ha successo, salva in array assigned
– Se non trovi drone compatibile o l’assegnazione fallisce, salva deliveryId in
array notAssigned
5. Restituisci oggetto con i due array
Esempio output
{
assigned: [
{ deliveryId: &quot;DEL-001&quot;, droneId: &quot;D-002&quot; },
{ deliveryId: &quot;DEL-003&quot;, droneId: &quot;D-004&quot; }
],
notAssigned: [&quot;DEL-005&quot;]
}
Note: - Dopo ogni assegnazione riuscita, quel drone non è più disponibile - Consulta la
documentazione per il body richiesto da POST /drones/:droneId/assign -
Un’assegnazione fallisce se la risposta non ha success: true

Esercizi DDN parte 2
*/


async function ricaricaDroni() {
    let DronesBody = await(await fetch('http://localhost:3000/drones')).json();

    //RACCOLTA BATTERY < 40
    let DronesBatteryLow = [];
    for (const drone of DronesBody.drones) {
        if(drone.battery < 40){
            DronesBatteryLow.push(drone);
        }
    }
    
    //RICARICA
    let ChargedDrones = [];
    for (const drone of DronesBatteryLow) {
        let DroneBLowURL = 'http://localhost:3000/drones/' + drone.id + '/battery';
        let LowBattery = drone.battery;
        let ChargedBattery = drone.battery + 30;
        let response = await fetch(DroneBLowURL, {
            method : 'PUT',
            headers : {'Content-Type' : 'application/json'},
            body : JSON.stringify({charge : ChargedBattery})
        });
        ChargedDrones.push({droneId: drone.id, batteryPrima: LowBattery, batteryDopo: ChargedBattery });
    }

    return ChargedDrones
}
async function puliziaConsegne() {
    let ConsegneBody = await(await fetch('http://localhost:3000/deliveries')).json();
    let numConsegneCancellate = 0;
    for (const deliveries of ConsegneBody.deliveries) {
        let ora = (Date.now() - new Date(deliveries.timeline.created).getTime()) / (1000 * 60 * 60) - 48;
        if(deliveries.status === 'pending' && ora > 0){
            let response = await fetch('http://localhost:3000/deliveries/' + deliveries.id, {
                method : 'DELETE'
            })
            numConsegneCancellate++;
        }
    }
    return numConsegneCancellate;
}

async function zonaCompatibile() {
    let ConsegneBody = await(await fetch('http://localhost:3000/deliveries')).json();
    let DronesBody = await(await fetch('http://localhost:3000/drones')).json();

    let assign = [];
    let notAssign = [];
    let notAssignedState = true;
    for (const deliveries of ConsegneBody.deliveries) {
        if(deliveries.status === 'pending' ){
            console.log('- ' + deliveries.id)
            for (const drone of DronesBody.drones) {
                if(drone.status === 'available' && drone.location.zone == deliveries.destination.zone){
                    console.log(deliveries.id + ' => ' + drone.id)

                    let newDroneURL = 'http://localhost:3000/drones/' + drone.id + '/assign'; 
                    console.log(newDroneURL)
                    let response = await fetch(newDroneURL, {
                        method : 'POST',
                        headers: {'Content-Type' : 'application/json'},
                        body : JSON.stringify({deliveryId : deliveries.id})
                    })
                    let r = await response.json()
                    
                    if(r.status === true){
                        console.log("assign")
                        //assign.push({deliveryId : deliveries.id, droneId : drone.id});
                    }else{
                        console.log("NOT assign")
                        //notAssign.push({deliveryId : deliveries.id, droneId : drone.id});
                        //notAssignedState = false;
                    }
                }
            }
        }
    }
    
    console.log('assign: ' + assign.deliveryId, '\nnotAssing: ' + notAssign.deliveryId);
}

async function print() {
    //Task 1
    let ricaricaDroniPrint = await ricaricaDroni();
    //console.log(ricaricaDroniPrint);

    //Task 2
    //let puliziaConsegnePrint = await puliziaConsegne();
    //console.log(puliziaConsegnePrint);


}

print();

zonaCompatibile()
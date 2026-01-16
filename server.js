const { randomInt } = require("crypto");
const http = require("http");
const server = http.createServer((req, res) => {
        let jsonarray =[
            {username : "Pietro", eta: 5, email: "pietro.v@gmail.com"},
            {username : "Matteo", eta: 25, email: "matteo.lafa@gmail.com"},
            {username : "Mattia", eta: 1, email: "mattia.buzze@gmail.com"},
            {username : "Maria", eta: 9, email: "maria.grazia@gmail.com"},
            {username : "Davide", eta: 50, email: "davide.gelato@gmail.com"}
        ]
    
    if(req.url === "/" && req.method === "GET"){ //se c'è una risorsa && se il metodo è GET
        res.statusCode = 200;
        res.setHeader("Content-Type", "text/plain")
        res.end("Ciaooooo, benvenuto!!");
    } if(req.url == "/" && req.method === "POST"){
        res.statusCode = 405; //Method not allowed
        res.setHeader("Allow", "GET");
        res.end();
    } else if(req.url === "/user" && req.method === "GET"){
        //Restituite un array JSON di 5 utenti
        //ogni utente è descritto da username, età, email
        res.statusCode=200;
        res.end(JSON.stringify(jsonarray));
    }else if(req.url === "/number" && req.method === "GET"){
        res.statusCode=200;
        res.setHeader("Content-Type", "text/plain")
        let n = Math.floor(Math.random() * 100 + 1);
        res.end(n.toString());
    }else if(req.url === "/number/:n" && req.method === "GET"){
        res.end()
    }
    else{
        res.statusCode=404;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({error : req.url + " Not found"}));
    }

}); //creo il server e ho logica di gestione

const PORT = 80;
const HOSTNAME = "localhost";

server.listen(PORT, HOSTNAME, () => {
    console.log("ONLINE su http:/" + HOSTNAME + ":" +PORT);
});
const s='{"body":{"order":{"id":"B-1042","card":null,"customer":{"name":"June Hale","phone":"6175550123"},"items":[{"name":"table flowers","qty":12,"price":"45.00"},{"name":"flower arch","qty":1,"price":"1,199.00"}],"address":{"city":"Boston","zip":"02134"}}}}';
const d=JSON.parse(s);
console.log(d.body.order.customer.name, d.body.order.items[0].name, d.body.order.items[1].price, d.order);
console.log(parseFloat("1,199.00"), Number("1,199.00"), Number("1,199.00".replace(",","")));
console.log("540.00"+"1,199.00", 540+1199);
console.log(Number("02134"), 0.1+0.2, 349.10+1199.20, Math.round(8.29*100), 8.29*100);
console.log(d.body.order.card ?? "no card", ("" ?? "x")==="" , 0||5, 0??5);
console.log([].map(x=>1).length);
try{JSON.parse("{'id': 1}")}catch(e){console.log(e.message)}
try{JSON.parse('{"id": 1,}')}catch(e){console.log(e.message)}
console.log(12*45, 12*45+1199, parseFloat("1,199.00")+540);

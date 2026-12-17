// import http from "http";
// import os from "os";
// import fs from "node:fs/promises";
// const filePath = "userData.json";
// async function createFile(data) {
//     try {
//         await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
//         console.log("File created successfully");
//     } catch (err) {
//         console.log(err);
//     }
// }
// async function readFile() {
//     try {
//         const content = await fs.readFile(filePath, "utf8");
//         const data = JSON.parse(content);
//         return data;
//     } catch (err) {
//         console.log(err);
//         return [];
//     }
// }
// async function run() {
//     try {
//         await fs.access(filePath);
//     } catch {
//         await createFile([
//             { Name: "Akshay", Role: "Developer" },
//             { Name: "Abhay", Role: "Designer" },
//             { Name: "Ansh", Role: "Manager" },
//         ]);
//     }
//     const server = http.createServer(async (req, res) => {
//         const url = req.url;
//         const method = req.method;


//         if (url === "/msg" && method === "GET") {
//             res.statusCode = 200;
//             res.setHeader("Content-Type", "text/plain");
//             res.end("Hello World");
//         } else if (url === "/sys" && method === "GET") {
//             res.statusCode = 200;
//             res.setHeader("Content-Type", "application/json");
//             const sysInfo = {
//                 platform: os.platform(),
//                 uptime: os.uptime(),
//             };
//             res.end(JSON.stringify(sysInfo));


//         } else if (url === "/employee" && method === "GET") {
//             res.statusCode = 200;
//             res.setHeader("Content-Type", "application/json");
//             const employees = await readFile();
//             res.end(JSON.stringify(employees));


//         } else if (url === "/create" && method === "POST") {
//             let body = "";
//             req.on("data", (chunk) => {
//                 body += chunk.toString();
//             });
//             req.on("end", async () => {
//                 try {
//                     const user = JSON.parse(body);
//                     const array = await readFile();
//                     array.push(user);
//                     await createFile(array);
//                     res.statusCode = 201;
//                     res.setHeader("Content-Type", "application/json");
//                     res.end(
//                         JSON.stringify({
//                             message: "User added successfully",
//                             user: user,
//                         }),
//                     );
//                     console.log(array);
//                 } catch (err) {
//                     res.statusCode = 400;
//                     res.setHeader("Content-Type", "application/json");
//                     res.end(
//                         JSON.stringify({
//                             message: "Invalid JSON",
//                         }),
//                     );
//                 }
//             });
//         }else if(url=="/create" && method=="post"){
//             let body=" ";
//             req.on("data ",(chunk)=>{
//                 body+=chunk;
//             });

//             req.on("end", ()=>{
//                 const data =JSON.parse(body);
//                 const newUser={
//                     id: data.id,
//                     name:data.id,
//                     name: data.name
//                 }
//             })

//         }
//          else {
//             res.statusCode = 404;
//             res.setHeader("Content-Type", "text/plain");
//             res.end("Route Not Found");
//         }
//     });
//     const port = 3000;
//     server.listen(port, () => {
//         console.log(`Server is running on port: ${port}`);
//     });
// }
// run();



import http from "http";
import os from "os";
import fs from "node:fs/promises";

const filePath = "userData.json";

async function createFile(data) {
    try {
        await fs.writeFile(
            filePath,
            JSON.stringify(data, null, 2),
            "utf8"
        );

        console.log("File created successfully");
    } catch (err) {
        console.log("Error writing file:", err);
    }
}

async function readFile() {
    try {
        const content = await fs.readFile(filePath, "utf8");
        const data = JSON.parse(content);

        return data;
    } catch (err) {
        console.log("Error reading file:", err);
        return [];
    }
}

async function run() {
    try {
        await fs.access(filePath);
    } catch {
        await createFile([
            {
                id: 1,
                name: "Akshay",
                role: "Developer"
            },
            {
                id: 2,
                name: "Abhay",
                role: "Designer"
            },
            {
                id: 3,
                name: "Ansh",
                role: "Manager"
            }
        ]);
    }

    const server = http.createServer(async (req, res) => {

        const url = req.url;
        const method = req.method;

        if (url === "/msg" && method === "GET") {

            res.statusCode = 200;
            res.setHeader("Content-Type", "text/plain");

            res.end("Hello World");
        }

        else if (url === "/sys" && method === "GET") {

            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json");

            const sysInfo = {
                platform: os.platform(),
                uptime: os.uptime()
            };

            res.end(JSON.stringify(sysInfo));
        }

        else if (url === "/employee" && method === "GET") {

            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json");

            const employees = await readFile();

            res.end(JSON.stringify(employees));
        }

        else if (url === "/create" && method === "POST") {

            let body = "";

            req.on("data", (chunk) => {
                body += chunk.toString();
            });
        }

        else if(url.startsWith("/delete/")&& method=="DELETE"){
            const id=url.split("/")[2];
            const index= userData.findIndex((u) => u.id==id);
            if(index==-1){
                return res.end("element not found");
            }

            userData.splice(index,1);
            res.end("user deleted successfully");
        }


            req.on("end", async () => {

                try {
                    const data = JSON.parse(body);

                    const newUser = {
                        id: data.id,
                        name: data.name,
                        role: data.role
                    };

                    const employees = await readFile();

                    employees.push(newUser);

                    await createFile(employees);

                    res.statusCode = 201;
                    res.setHeader(
                        "Content-Type",
                        "application/json"
                    );

                    res.end(
                        JSON.stringify({
                            message: "User added successfully",
                            user: newUser
                        })
                    );

                    console.log("New user:", newUser);

                } catch (err) {

                    res.statusCode = 400;
                    res.setHeader(
                        "Content-Type",
                        "application/json"
                    );

                    res.end(
                        JSON.stringify({
                            message: "Invalid JSON data"
                        })
                    );
                }
            });
        }

        else {

            res.statusCode = 404;
            res.setHeader("Content-Type", "text/plain");

            res.end("Route Not Found");
        }
    });

    const port = 3000;

    server.listen(port, () => {
        console.log(`Server is running on port ${port}`);
    });
}

run();
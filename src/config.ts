import fs from "fs";
import os from "os";
import path from "path";

const CONFIG_FILE_NAME = ".rrs_aggregator_ts.json";

type Config = {
    dbUrl: string;
    currentUserName: string;
}

export function setUser(user: string) {
    const config = readConfig();
    config.currentUserName = user;
    writeConfig(config);    
}

export function readConfig(): Config {
    try {
        const configPath = getConfigFilePath();        
        const configJSON = fs.readFileSync(configPath, {encoding: "utf-8"})
        const rawConfig = JSON.parse(configJSON);     
        const configCamelCase = convertConfigFields(rawConfig);
        if (!validateConfig(configCamelCase)) {
           throw new Error ("Config file is corrupted!"); 
        }
        return configCamelCase as Config;
    } catch (e) {
        if (e instanceof Error){
            console.log(e.message);            
        }
        throw e;
    }
}

function getConfigFilePath(): string {
    return path.join(os.homedir(),CONFIG_FILE_NAME); 
}

function convertConfigFields(config: any | Config) {
    if (validateConfig(config)) {
        return {
            "db_url": config.dbUrl,
            "current_user_name": config.currentUserName
        }
    } else {
        return {
            "dbUrl": config.db_url,
            "currentUserName": config.current_user_name
        }
    }
}

function validateConfig(rawConfig: any): rawConfig is Config {
    if (typeof rawConfig !== "object" || rawConfig === null) {
        return false;
    }
    if (typeof rawConfig.dbUrl !== "string" || typeof rawConfig.currentUserName !== "string") {
        return false;
    }
    return true;
}

function writeConfig(cfg: Config): void {
    try {
        const configPath = getConfigFilePath(); 
        const snakeConfig = convertConfigFields(cfg);
        const configJSON = JSON.stringify(snakeConfig);       
        fs.writeFileSync(configPath, configJSON, {encoding: "utf-8"});
    } catch (e) {
        if (e instanceof Error){
            console.log(e.message);            
        }
        throw e;
    }
}

 
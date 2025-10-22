# Guía de Instalación - Windows

## ✅ Estado Actual

- ✅ Node.js 22.16.0 - **INSTALADO**
- ✅ npm 10.9.2 - **INSTALADO**
- ❌ AWS CLI - **FALTA INSTALAR**
- ❌ SAM CLI - **FALTA INSTALAR**

## 📦 Instalación

### Opción 1: Instalación Rápida (Recomendada)

#### 1. Instalar AWS CLI

**Descarga el instalador MSI:**
```
https://awscli.amazonaws.com/AWSCLIV2.msi
```

**O con PowerShell (como administrador):**
```powershell
msiexec.exe /i https://awscli.amazonaws.com/AWSCLIV2.msi
```

**Verificar instalación:**
```bash
aws --version
# Debería mostrar: aws-cli/2.x.x
```

#### 2. Instalar SAM CLI

**Descarga el instalador MSI:**
```
https://github.com/aws/aws-sam-cli/releases/latest/download/AWS_SAM_CLI_64_PY3.msi
```

**O con PowerShell (como administrador):**
```powershell
$url = "https://github.com/aws/aws-sam-cli/releases/latest/download/AWS_SAM_CLI_64_PY3.msi"
Invoke-WebRequest -Uri $url -OutFile "SAM_CLI_Installer.msi"
Start-Process msiexec.exe -Wait -ArgumentList '/i SAM_CLI_Installer.msi /quiet'
```

**Verificar instalación:**
```bash
sam --version
# Debería mostrar: SAM CLI, version 1.x.x
```

### Opción 2: Con Chocolatey (Si lo tienes instalado)

```bash
# Instalar Chocolatey primero si no lo tienes:
# Ver: https://chocolatey.org/install

# Instalar AWS CLI
choco install awscli -y

# Instalar SAM CLI
choco install aws-sam-cli -y
```

### Opción 3: Con pip (Python)

```bash
# Necesitas Python instalado
pip install awscli aws-sam-cli
```

---

## ⚙️ Configuración Post-Instalación

### 1. Reiniciar Terminal

**IMPORTANTE**: Después de instalar, cierra y abre una nueva terminal.

### 2. Verificar Instalaciones

```bash
node --version    # ✅ Ya tienes v22.16.0
npm --version     # ✅ Ya tienes 10.9.2
aws --version     # Debería funcionar ahora
sam --version     # Debería funcionar ahora
```

### 3. Configurar AWS Credentials

```bash
aws configure
```

Te pedirá:
```
AWS Access Key ID [None]: TU_ACCESS_KEY_AQUI
AWS Secret Access Key [None]: TU_SECRET_KEY_AQUI
Default region name [None]: us-east-1
Default output format [None]: json
```

**¿Dónde conseguir las credenciales?**
1. Ve a AWS Console: https://console.aws.amazon.com/
2. Click en tu nombre (arriba derecha) → Security Credentials
3. En "Access keys" → Create access key
4. Copia el Access Key ID y Secret Access Key

---

## 🚀 Instalar Dependencias del Proyecto

```bash
# Navega al proyecto
cd D:\Retos\Nexton\file-metadata-service

# Instalar dependencias root
npm install

# Instalar dependencias de cada Lambda
cd lambda/uploadHandler && npm install && cd ../..
cd lambda/metadataHandler && npm install && cd ../..
cd lambda/metadataExtractor && npm install && cd ../..
```

O usa el script:
```bash
./scripts/setup-local.sh
```

---

## ✅ Checklist Final

Antes de deployar, verifica:

- [ ] AWS CLI instalado (`aws --version`)
- [ ] SAM CLI instalado (`sam --version`)
- [ ] AWS configurado (`aws sts get-caller-identity`)
- [ ] Dependencias instaladas (`ls node_modules`)
- [ ] Lambda dependencies instaladas (`ls lambda/*/node_modules`)

---

## 🎯 Siguiente Paso: Deploy

Una vez todo instalado:

```bash
# Build
sam build

# Deploy (primera vez)
sam deploy --guided

# Deploys siguientes
sam deploy
```

---

## 🐛 Troubleshooting

### Error: "aws: command not found"

**Solución**:
1. Reinicia la terminal
2. Verifica que esté en el PATH: `echo $PATH`
3. Reinstala AWS CLI

### Error: "sam: command not found"

**Solución**:
1. Reinicia la terminal
2. Si instalaste con pip: verifica que Python/Scripts esté en PATH

### Error: "Unable to locate credentials"

**Solución**:
```bash
aws configure
# Ingresa tus credenciales
```

### Error al compilar TypeScript

**Solución**:
```bash
cd lambda/uploadHandler
npm install
cd ../..
```

---

## 📚 Links Útiles

- **AWS CLI Docs**: https://docs.aws.amazon.com/cli/
- **SAM CLI Docs**: https://docs.aws.amazon.com/serverless-application-model/
- **Getting AWS Credentials**: https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-files.html

---

¿Todo listo? Ejecuta:
```bash
aws --version && sam --version && echo "✅ Todo instalado!"
```

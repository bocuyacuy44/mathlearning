#!/usr/bin/env python3
"""
Script untuk install semua dependencies yang diperlukan
"""

import subprocess
import sys
import os
from pathlib import Path

def run_command(cmd, description, cwd=None):
    """Run command with error handling"""
    print(f"📦 {description}...")
    try:
        result = subprocess.run(cmd, check=True, cwd=cwd, capture_output=True, text=True)
        print(f"✅ {description} completed")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ {description} failed: {e}")
        if e.stdout:
            print(f"stdout: {e.stdout}")
        if e.stderr:
            print(f"stderr: {e.stderr}")
        return False
    except FileNotFoundError:
        print(f"❌ Command not found for {description}")
        return False

def install_python_dependencies():
    """Install Python/Backend dependencies"""
    backend_dir = Path(__file__).parent / 'backend'
    
    print("\n🐍 Installing Python Dependencies...")
    
    # Check if virtual environment should be created
    venv_path = backend_dir / 'venv'
    if not venv_path.exists():
        print("Creating virtual environment...")
        if run_command([sys.executable, '-m', 'venv', 'venv'], 
                      "Create virtual environment", 
                      cwd=backend_dir):
            print("✅ Virtual environment created")
        else:
            print("⚠️ Could not create virtual environment, using system Python")
    
    # Determine Python executable
    if venv_path.exists():
        if sys.platform == "win32":
            python_exec = str(venv_path / 'Scripts' / 'python.exe')
            pip_exec = str(venv_path / 'Scripts' / 'pip.exe')
        else:
            python_exec = str(venv_path / 'bin' / 'python')
            pip_exec = str(venv_path / 'bin' / 'pip')
    else:
        python_exec = sys.executable
        pip_exec = 'pip'
    
    # Install requirements
    requirements_file = backend_dir / 'requirements.txt'
    if requirements_file.exists():
        return run_command([pip_exec, 'install', '-r', 'requirements.txt'], 
                          "Install Python packages", 
                          cwd=backend_dir)
    else:
        print("❌ requirements.txt not found")
        return False

def install_node_dependencies():
    """Install Node.js/Frontend dependencies"""
    root_dir = Path(__file__).parent
    
    print("\n📦 Installing Node.js Dependencies...")
    
    # Check if package.json exists
    package_json = root_dir / 'package.json'
    if not package_json.exists():
        print("❌ package.json not found")
        return False
    
    # Determine package manager
    yarn_lock = root_dir / 'yarn.lock'
    npm_lock = root_dir / 'package-lock.json'
    
    # Check if yarn is available
    try:
        result = subprocess.run(['yarn', '--version'], capture_output=True, text=True)
        has_yarn = result.returncode == 0
    except FileNotFoundError:
        has_yarn = False
    
    # Choose package manager
    if has_yarn and (yarn_lock.exists() or not npm_lock.exists()):
        package_manager = 'yarn'
        install_cmd = ['yarn', 'install']
    else:
        package_manager = 'npm'
        install_cmd = ['npm', 'install']
    
    print(f"Using {package_manager} for package management")
    
    return run_command(install_cmd, 
                      f"Install Node.js packages with {package_manager}", 
                      cwd=root_dir)

def check_system_requirements():
    """Check if required system tools are available"""
    print("🔍 Checking System Requirements...")
    
    requirements = []
    
    # Check Python
    try:
        python_version = subprocess.run([sys.executable, '--version'], 
                                      capture_output=True, text=True)
        if python_version.returncode == 0:
            version = python_version.stdout.strip()
            print(f"✅ Python: {version}")
            requirements.append(('Python', True, version))
        else:
            requirements.append(('Python', False, 'Not found'))
    except:
        requirements.append(('Python', False, 'Not found'))
    
    # Check Node.js
    try:
        node_version = subprocess.run(['node', '--version'], 
                                    capture_output=True, text=True)
        if node_version.returncode == 0:
            version = node_version.stdout.strip()
            print(f"✅ Node.js: {version}")
            requirements.append(('Node.js', True, version))
        else:
            requirements.append(('Node.js', False, 'Not found'))
    except:
        requirements.append(('Node.js', False, 'Not found'))
    
    # Check PostgreSQL (optional check)
    try:
        pg_version = subprocess.run(['psql', '--version'], 
                                  capture_output=True, text=True)
        if pg_version.returncode == 0:
            version = pg_version.stdout.strip()
            print(f"✅ PostgreSQL: {version}")
            requirements.append(('PostgreSQL', True, version))
        else:
            requirements.append(('PostgreSQL', False, 'Not found'))
    except:
        print("⚠️ PostgreSQL: Not found in PATH (might still be installed)")
        requirements.append(('PostgreSQL', None, 'Not in PATH'))
    
    return requirements

def main():
    print("🔧 Math Training App - Dependency Installer")
    print("=" * 60)
    
    # Check system requirements
    requirements = check_system_requirements()
    
    # Check for critical missing requirements
    python_ok = next((req[1] for req in requirements if req[0] == 'Python'), False)
    node_ok = next((req[1] for req in requirements if req[0] == 'Node.js'), False)
    
    if not python_ok:
        print("\n❌ Python is required but not found!")
        print("Please install Python 3.8+ from https://python.org")
        return
    
    if not node_ok:
        print("\n❌ Node.js is required but not found!")
        print("Please install Node.js 16+ from https://nodejs.org")
        return
    
    print(f"\n🚀 Starting dependency installation...")
    
    # Install Python dependencies
    python_success = install_python_dependencies()
    
    # Install Node.js dependencies
    node_success = install_node_dependencies()
    
    # Summary
    print("\n" + "=" * 60)
    print("📊 Installation Summary:")
    print(f"🐍 Python dependencies: {'✅ Success' if python_success else '❌ Failed'}")
    print(f"📦 Node.js dependencies: {'✅ Success' if node_success else '❌ Failed'}")
    
    if python_success and node_success:
        print("\n🎉 All dependencies installed successfully!")
        print("\nNext steps:")
        print("1. Setup PostgreSQL database:")
        print("   python setup_database.py")
        print("2. Start the application:")
        print("   python run_full_app.py")
        print("3. Or start services individually:")
        print("   python start_backend.py")
        print("   python start_frontend.py")
    else:
        print("\n⚠️ Some dependencies failed to install.")
        print("Please check the errors above and try again.")
        print("You may need to install missing system packages.")

if __name__ == "__main__":
    main()
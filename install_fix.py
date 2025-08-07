#!/usr/bin/env python3
"""
Script perbaikan untuk install dependencies dengan Windows compatibility
"""

import subprocess
import sys
import os
from pathlib import Path

def install_python_dependencies_manual():
    """Install Python dependencies secara manual dengan fallback options"""
    backend_dir = Path(__file__).parent / 'backend'
    
    print("\n🐍 Installing Python Dependencies (Manual Mode)...")
    
    # Change to backend directory
    original_dir = os.getcwd()
    os.chdir(backend_dir)
    
    try:
        # Upgrade pip first
        print("📦 Upgrading pip...")
        subprocess.run([sys.executable, '-m', 'pip', 'install', '--upgrade', 'pip'], check=True)
        
        # Install packages one by one with fallback
        packages = [
            'fastapi',
            'uvicorn[standard]', 
            'sqlalchemy',
            'psycopg2-binary',
            'alembic',
            'python-jose[cryptography]',
            'passlib[bcrypt]',
            'python-multipart',
            'pydantic',
            'python-decouple'
        ]
        
        successful_packages = []
        failed_packages = []
        
        for package in packages:
            try:
                print(f"📦 Installing {package}...")
                subprocess.run([sys.executable, '-m', 'pip', 'install', package], check=True, capture_output=True)
                successful_packages.append(package)
                print(f"✅ {package} installed successfully")
            except subprocess.CalledProcessError as e:
                print(f"❌ Failed to install {package}")
                failed_packages.append(package)
        
        print(f"\n📊 Installation Summary:")
        print(f"✅ Successful: {len(successful_packages)} packages")
        print(f"❌ Failed: {len(failed_packages)} packages")
        
        if failed_packages:
            print(f"\n⚠️ Failed packages: {', '.join(failed_packages)}")
            print("Trying alternative installation methods...")
            
            # Try installing failed packages with --no-deps for critical ones
            for package in failed_packages:
                if package == 'pydantic':
                    try:
                        print(f"📦 Trying {package} with --prefer-binary...")
                        subprocess.run([sys.executable, '-m', 'pip', 'install', '--prefer-binary', package], check=True)
                        print(f"✅ {package} installed with --prefer-binary")
                    except:
                        print(f"❌ Still failed to install {package}")
        
        return len(failed_packages) == 0
        
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        return False
    finally:
        os.chdir(original_dir)

def fix_npm_issue():
    """Try to fix npm PATH issue"""
    print("\n📦 Checking Node.js and npm setup...")
    
    # Check Node.js
    try:
        node_result = subprocess.run(['node', '--version'], capture_output=True, text=True)
        if node_result.returncode == 0:
            print(f"✅ Node.js: {node_result.stdout.strip()}")
        else:
            print("❌ Node.js not found")
            return False
    except FileNotFoundError:
        print("❌ Node.js not found in PATH")
        return False
    
    # Check npm in multiple locations
    npm_locations = [
        'npm',
        'npm.cmd',
        str(Path(os.environ.get('PROGRAMFILES', '')) / 'nodejs' / 'npm.cmd'),
        str(Path(os.environ.get('PROGRAMFILES(X86)', '')) / 'nodejs' / 'npm.cmd'),
        str(Path(os.environ.get('APPDATA', '')) / 'npm' / 'npm.cmd'),
    ]
    
    working_npm = None
    for npm_path in npm_locations:
        try:
            result = subprocess.run([npm_path, '--version'], capture_output=True, text=True)
            if result.returncode == 0:
                working_npm = npm_path
                print(f"✅ npm found at: {npm_path}")
                print(f"✅ npm version: {result.stdout.strip()}")
                break
        except (FileNotFoundError, OSError):
            continue
    
    if not working_npm:
        print("❌ npm not found in any expected location")
        print("\n💡 Solutions:")
        print("1. Reinstall Node.js from https://nodejs.org (make sure to check 'Add to PATH')")
        print("2. Or restart your terminal/command prompt")
        print("3. Or manually add Node.js to your PATH")
        return False
    
    return working_npm

def install_node_dependencies_manual(npm_path):
    """Install Node.js dependencies manually"""
    root_dir = Path(__file__).parent
    
    print(f"\n📦 Installing Node.js dependencies with {npm_path}...")
    
    try:
        # Change to root directory
        original_dir = os.getcwd()
        os.chdir(root_dir)
        
        # Install dependencies
        subprocess.run([npm_path, 'install'], check=True)
        print("✅ Node.js dependencies installed successfully")
        return True
        
    except subprocess.CalledProcessError as e:
        print(f"❌ Failed to install Node.js dependencies: {e}")
        return False
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        return False
    finally:
        os.chdir(original_dir)

def test_backend_import():
    """Test if backend can import successfully"""
    backend_dir = Path(__file__).parent / 'backend'
    
    print("\n🧪 Testing backend imports...")
    
    # Add backend to path temporarily
    import sys
    sys.path.insert(0, str(backend_dir))
    
    try:
        # Test basic imports
        import fastapi
        print("✅ FastAPI import successful")
        
        import sqlalchemy
        print("✅ SQLAlchemy import successful")
        
        import pydantic
        print("✅ Pydantic import successful")
        
        # Test our modules (without database connection)
        try:
            import schemas
            print("✅ Custom schemas import successful")
        except Exception as e:
            print(f"⚠️ Custom schemas import issue: {e}")
        
        return True
        
    except ImportError as e:
        print(f"❌ Import error: {e}")
        return False
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        return False
    finally:
        sys.path.remove(str(backend_dir))

def main():
    print("🔧 Math Training App - Installation Fix")
    print("=" * 60)
    print("🎯 Fixing Windows-specific installation issues...")
    
    # Fix Python dependencies
    print("\n" + "="*50)
    python_success = install_python_dependencies_manual()
    
    # Fix npm and Node dependencies  
    print("\n" + "="*50)
    npm_path = fix_npm_issue()
    node_success = False
    
    if npm_path:
        node_success = install_node_dependencies_manual(npm_path)
    
    # Test backend imports
    print("\n" + "="*50)
    backend_test = test_backend_import() if python_success else False
    
    # Final summary
    print("\n" + "=" * 60)
    print("📊 Final Installation Summary:")
    print(f"🐍 Python dependencies: {'✅ Success' if python_success else '❌ Failed'}")
    print(f"📦 Node.js dependencies: {'✅ Success' if node_success else '❌ Failed'}")
    print(f"🧪 Backend import test: {'✅ Success' if backend_test else '❌ Failed'}")
    
    if python_success and node_success and backend_test:
        print("\n🎉 Installation fixed successfully!")
        print("\nNext steps:")
        print("1. python setup_database.py")
        print("2. python run_full_app.py")
    else:
        print("\n⚠️ Some issues remain. Manual steps needed:")
        
        if not python_success:
            print("\n🐍 Python Issues:")
            print("- Try: pip install --upgrade pip")
            print("- Install Microsoft C++ Build Tools")
            print("- Or use Python 3.11 instead of 3.13")
        
        if not node_success:
            print("\n📦 Node.js Issues:")
            print("- Reinstall Node.js from https://nodejs.org")
            print("- Make sure to check 'Add to PATH' during installation")
            print("- Restart your terminal after installation")

if __name__ == "__main__":
    main()
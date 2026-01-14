// public/auth.js - Versión simplificada (solo manejo de navegación)
class AuthSystem {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    async init() {
        await this.checkAuth();
        this.updateNavigation();
    }

    // Verificar si el usuario está autenticado
    async checkAuth() {
        try {
            const response = await fetch('/api/auth/current-user', {
                credentials: 'include'
            });
            
            const result = await response.json();
            
            if (result.success && result.user) {
                this.currentUser = result.user;
                console.log('✅ Usuario autenticado:', this.currentUser);
                return true;
            }
            return false;
        } catch (error) {
            console.log('🔐 No hay usuario autenticado');
            return false;
        }
    }

    // Actualizar la navegación
    updateNavigation() {
        const guestSection = document.getElementById('guestSection');
        const userSection = document.getElementById('userSection');
        const userName = document.getElementById('userName');

        if (this.currentUser) {
            // Usuario logueado: mostrar menú de usuario
            if (guestSection) guestSection.style.display = 'none';
            if (userSection) {
                userSection.style.display = 'flex';
                userSection.style.alignItems = 'center';
            }
            if (userName) {
                userName.textContent = this.getFirstName();
            }
        } else {
            // Usuario NO logueado: mostrar botón de login
            if (guestSection) guestSection.style.display = 'block';
            if (userSection) userSection.style.display = 'none';
        }
    }

    // Obtener solo el primer nombre
    getFirstName() {
        if (!this.currentUser || !this.currentUser.nombreCompleto) return 'Usuario';
        return this.currentUser.nombreCompleto.split(' ')[0];
    }

    // Cerrar sesión
    async logout() {
        if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
            try {
                const response = await fetch('/api/auth/logout', {
                    method: 'POST',
                    credentials: 'include'
                });
                
                const result = await response.json();
                
                if (result.success) {
                    this.currentUser = null;
                    // Recargar para mostrar el botón de login
                    window.location.reload();
                }
            } catch (error) {
                console.error('Error al cerrar sesión:', error);
                alert('❌ Error al cerrar sesión');
            }
        }
    }
}

// Hacer logout accesible globalmente
window.logout = function() {
    if (window.authSystem) {
        window.authSystem.logout();
    }
};

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    window.authSystem = new AuthSystem();
});
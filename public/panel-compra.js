// Variables globales
let currentOption = 'rent';
let currentDuration = 3;
let basePrice = 1500;
let totalPrice = basePrice;
let selectedSize = 'S';
let selectedDates = {
    eventDate: '',
    returnDate: ''
};
// Agregar al inicio del DOMContentLoaded:
document.addEventListener('DOMContentLoaded', function() {
    // Cargar datos del vestido seleccionado
    const dressData = JSON.parse(localStorage.getItem('selectedDress'));
    if (dressData) {
        loadDressData(dressData);
    }
    
    // ... resto del código ...
});

function loadDressData(dressData) {
    // Actualizar título
    document.getElementById('dressTitle').textContent = dressData.name;
    
    // Actualizar imagen
    const dressImage = document.getElementById('dressImage');
    dressImage.src = dressData.image;
    dressImage.onerror = function() {
        this.src = 'https://via.placeholder.com/500x600/8B7355/FFFFFF?text=' + encodeURIComponent(dressData.name);
    };
    
    // Actualizar código
    document.querySelector('.dress-code').textContent = `Código: V${dressData.category.toUpperCase().charAt(0)}-${String(dressId).padStart(3, '0')}`;
    
    // Actualizar precios
    basePrice = dressData.basePrice;
    updateBasePrice();
    calculateTotal();
}
// Inicialización cuando el DOM está listo
document.addEventListener('DOMContentLoaded', function() {
    initializeDatePickers();
    initializeThumbnails();
    initializeEventListeners();
    calculateTotal();
    updateUserInfo();
});

// Inicializar selectores de fecha
function initializeDatePickers() {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    
    const eventDateInput = document.getElementById('eventDate');
    const returnDateInput = document.getElementById('returnDate');
    
    // Establecer fecha mínima (mañana)
    const minDate = formatDateForInput(tomorrow);
    eventDateInput.min = minDate;
    returnDateInput.min = minDate;
    
    // Establecer fechas predeterminadas (evento en 3 días, devolución en 6 días)
    const defaultEventDate = new Date(today);
    defaultEventDate.setDate(today.getDate() + 3);
    const defaultReturnDate = new Date(defaultEventDate);
    defaultReturnDate.setDate(defaultEventDate.getDate() + 3);
    
    eventDateInput.value = formatDateForInput(defaultEventDate);
    returnDateInput.value = formatDateForInput(defaultReturnDate);
    
    selectedDates.eventDate = eventDateInput.value;
    selectedDates.returnDate = returnDateInput.value;
    
    // Añadir event listeners
    eventDateInput.addEventListener('change', function() {
        selectedDates.eventDate = this.value;
        const eventDate = new Date(this.value);
        const minReturnDate = new Date(eventDate);
        minReturnDate.setDate(eventDate.getDate() + 1);
        returnDateInput.min = formatDateForInput(minReturnDate);
        
        if (new Date(returnDateInput.value) < minReturnDate) {
            returnDateInput.value = formatDateForInput(minReturnDate);
            selectedDates.returnDate = returnDateInput.value;
        }
        
        updateDatesInSummary();
    });
    
    returnDateInput.addEventListener('change', function() {
        selectedDates.returnDate = this.value;
        updateDatesInSummary();
    });
}

// Formatear fecha para input type="date"
function formatDateForInput(date) {
    return date.toISOString().split('T')[0];
}

// Inicializar miniaturas de imágenes
function initializeThumbnails() {
    const thumbnails = document.querySelectorAll('.thumbnail');
    const mainImage = document.getElementById('dressImage');
    
    thumbnails.forEach(thumbnail => {
        thumbnail.addEventListener('click', function() {
            // Remover clase activa de todas las miniaturas
            thumbnails.forEach(t => t.classList.remove('active'));
            
            // Agregar clase activa a la miniatura clickeada
            this.classList.add('active');
            
            // Cambiar imagen principal (en un caso real, cambiaría la URL)
            const altText = this.getAttribute('alt');
            mainImage.setAttribute('alt', altText);
        });
    });
}

// Inicializar event listeners
function initializeEventListeners() {
    // Selector de opción (renta vs compra)
    const rentOptionBtn = document.getElementById('rentOption');
    const buyOptionBtn = document.getElementById('buyOption');
    
    rentOptionBtn.addEventListener('click', function() {
        switchOption('rent');
    });
    
    buyOptionBtn.addEventListener('click', function() {
        switchOption('buy');
    });
    
    // Opciones de duración
    const durationOptions = document.querySelectorAll('.duration-option');
    durationOptions.forEach(option => {
        option.addEventListener('click', function() {
            durationOptions.forEach(o => o.classList.remove('active'));
            this.classList.add('active');
            
            currentDuration = parseInt(this.dataset.days);
            basePrice = parseInt(this.dataset.price);
            
            updateBasePrice();
            calculateTotal();
        });
    });
    
    // Opciones de talla
    const sizeOptions = document.querySelectorAll('.size-option');
    sizeOptions.forEach(option => {
        option.addEventListener('click', function() {
            sizeOptions.forEach(o => o.classList.remove('active'));
            this.classList.add('active');
            selectedSize = this.textContent;
            
            updateSizeInSummary();
        });
    });
    
    // Opciones adicionales (checkboxes)
    const additionalOptions = document.querySelectorAll('.additional-options input[type="checkbox"]');
    additionalOptions.forEach(option => {
        option.addEventListener('change', calculateTotal);
    });
    
    // Opciones de envío (radios)
    const shippingOptions = document.querySelectorAll('input[name="shipping"]');
    shippingOptions.forEach(option => {
        option.addEventListener('change', calculateTotal);
    });
    
    // Opciones de garantía (radios)
    const warrantyOptions = document.querySelectorAll('input[name="warranty"]');
    warrantyOptions.forEach(option => {
        option.addEventListener('change', calculateTotal);
    });
    
    // Métodos de pago
    const methodOptions = document.querySelectorAll('.method-option');
    methodOptions.forEach(option => {
        option.addEventListener('click', function() {
            methodOptions.forEach(o => o.classList.remove('active'));
            this.classList.add('active');
            
            const method = this.dataset.method;
            switchPaymentMethod(method);
        });
    });
    
    // Cerrar modal
    const closeModalBtn = document.querySelector('.close-modal');
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closePaymentModal);
    }
    
    // Cerrar modal al hacer clic fuera
    window.addEventListener('click', function(event) {
        const modal = document.getElementById('paymentModal');
        if (event.target === modal) {
            closePaymentModal();
        }
    });
}

// Cambiar entre renta y compra
function switchOption(option) {
    currentOption = option;
    
    const rentOptionBtn = document.getElementById('rentOption');
    const buyOptionBtn = document.getElementById('buyOption');
    const rentOptions = document.getElementById('rentOptions');
    const buyOptions = document.getElementById('buyOptions');
    
    // Actualizar botones activos
    rentOptionBtn.classList.remove('active');
    buyOptionBtn.classList.remove('active');
    
    // Actualizar contenido visible
    rentOptions.classList.remove('active');
    buyOptions.classList.remove('active');
    
    if (option === 'rent') {
        rentOptionBtn.classList.add('active');
        rentOptions.classList.add('active');
        basePrice = 1500; // Precio base para renta de 3 días
        document.getElementById('basePrice').textContent = `$${basePrice}`;
        document.querySelector('.summary-item:nth-child(2) span:first-child').textContent = `Período de renta (${currentDuration} días)`;
    } else {
        buyOptionBtn.classList.add('active');
        buyOptions.classList.add('active');
        basePrice = 12000; // Precio base para compra
        document.getElementById('basePrice').textContent = `$${basePrice}`;
        document.querySelector('.summary-item:nth-child(2) span:first-child').textContent = 'Compra permanente';
    }
    
    calculateTotal();
    updateOptionInSummary();
}

// Cambiar método de pago
function switchPaymentMethod(method) {
    const paymentForms = document.querySelectorAll('.payment-form');
    paymentForms.forEach(form => form.classList.remove('active'));
    
    document.getElementById(`${method}Payment`).classList.add('active');
}

// Actualizar precio base en resumen
function updateBasePrice() {
    document.getElementById('basePrice').textContent = `$${basePrice}`;
    document.querySelector('.summary-item:nth-child(2) span:last-child').textContent = `$${basePrice}`;
}

// Actualizar tamaño en resumen
function updateSizeInSummary() {
    const modalOption = document.getElementById('modalOption');
    if (currentOption === 'rent') {
        modalOption.textContent = `Renta (${currentDuration} días) - Talla ${selectedSize}`;
    } else {
        modalOption.textContent = `Compra - Talla ${selectedSize}`;
    }
}

// Actualizar fechas en resumen
function updateDatesInSummary() {
    // Aquí podrías actualizar información de fechas en el resumen si es necesario
}

// Actualizar opción en resumen
function updateOptionInSummary() {
    const modalOption = document.getElementById('modalOption');
    if (currentOption === 'rent') {
        modalOption.textContent = `Renta (${currentDuration} días)`;
    } else {
        modalOption.textContent = 'Compra permanente';
    }
}

// Calcular total
function calculateTotal() {
    let total = basePrice;
    const summaryItems = document.querySelectorAll('.summary-item.additional');
    
    // Resetear todos los items adicionales
    summaryItems.forEach(item => {
        item.style.display = 'none';
        const priceSpan = item.querySelector('span:last-child');
        priceSpan.textContent = '$0';
    });
    
    // Para renta
    if (currentOption === 'rent') {
        // Seguro
        const insuranceCheckbox = document.getElementById('insurance');
        if (insuranceCheckbox && insuranceCheckbox.checked) {
            total += 200;
            summaryItems[0].style.display = 'flex';
            summaryItems[0].querySelector('span:last-child').textContent = '$200';
        }
        
        // Entrega express
        const expressDeliveryCheckbox = document.getElementById('expressDelivery');
        if (expressDeliveryCheckbox && expressDeliveryCheckbox.checked) {
            total += 300;
            summaryItems[1].style.display = 'flex';
            summaryItems[1].querySelector('span:last-child').textContent = '$300';
        }
        
        // Alteraciones
        const alterationsCheckbox = document.getElementById('alterations');
        if (alterationsCheckbox && alterationsCheckbox.checked) {
            total += 500;
            summaryItems[2].style.display = 'flex';
            summaryItems[2].querySelector('span:last-child').textContent = '$500';
        }
        
        // Envío (gratis para renta)
        document.querySelector('.summary-item:nth-child(6) span:last-child').textContent = '$0';
    }
    // Para compra
    else {
        // Envío
        const selectedShipping = document.querySelector('input[name="shipping"]:checked');
        if (selectedShipping && selectedShipping.value !== 'standard') {
            const shippingPrice = selectedShipping.value === 'express' ? 250 : 500;
            total += shippingPrice;
            document.querySelector('.summary-item:nth-child(6) span:last-child').textContent = `$${shippingPrice}`;
        } else {
            document.querySelector('.summary-item:nth-child(6) span:last-child').textContent = '$0';
        }
        
        // Garantía
        const selectedWarranty = document.querySelector('input[name="warranty"]:checked');
        if (selectedWarranty && selectedWarranty.value !== 'none') {
            const warrantyPrice = selectedWarranty.value === '6months' ? 300 : 500;
            total += warrantyPrice;
            summaryItems[3].style.display = 'flex';
            summaryItems[3].querySelector('span:last-child').textContent = `$${warrantyPrice}`;
        }
    }
    
    totalPrice = total;
    
    // Actualizar total en la UI
    document.getElementById('totalPrice').textContent = `$${totalPrice}`;
    document.getElementById('modalTotal').textContent = `$${totalPrice} MXN`;
}

// Agregar a favoritos
function addToFavorites() {
    const dressData = {
        id: 'VN-001',
        title: 'Elegancia Nocturna',
        price: basePrice,
        option: currentOption,
        size: selectedSize
    };
    
    // En un caso real, enviarías esto al servidor
    console.log('Agregando a favoritos:', dressData);
    
    // Mostrar feedback al usuario
    alert('¡Vestido agregado a tus favoritos!');
}

// Proceder al pago
function proceedToPayment() {
    // Validar que todo esté completo
    if (!selectedDates.eventDate || !selectedDates.returnDate) {
        alert('Por favor, selecciona las fechas del evento y devolución.');
        return;
    }
    
    if (!selectedSize) {
        alert('Por favor, selecciona una talla.');
        return;
    }
    
    // Actualizar información en el modal
    updateSizeInSummary();
    updateOptionInSummary();
    
    // Mostrar modal de pago
    const modal = document.getElementById('paymentModal');
    modal.style.display = 'block';
}

// Cerrar modal de pago
function closePaymentModal() {
    const modal = document.getElementById('paymentModal');
    modal.style.display = 'none';
}

// Confirmar pago
function confirmPayment() {
    // Validar método de pago
    const selectedMethod = document.querySelector('.method-option.active');
    if (!selectedMethod) {
        alert('Por favor, selecciona un método de pago.');
        return;
    }
    
    const method = selectedMethod.dataset.method;
    
    // Validar formulario según método
    if (method === 'card') {
        const cardNumber = document.getElementById('cardNumber').value;
        const expiryDate = document.getElementById('expiryDate').value;
        const cvv = document.getElementById('cvv').value;
        const cardName = document.getElementById('cardName').value;
        
        if (!cardNumber || !expiryDate || !cvv || !cardName) {
            alert('Por favor, completa todos los campos de la tarjeta.');
            return;
        }
        
        if (!validateCardNumber(cardNumber)) {
            alert('Número de tarjeta inválido.');
            return;
        }
        
        if (!validateExpiryDate(expiryDate)) {
            alert('Fecha de expiración inválida.');
            return;
        }
    }
    
    // En un caso real, aquí procesarías el pago
    const paymentData = {
        dressId: 'VN-001',
        dressTitle: 'Elegancia Nocturna',
        option: currentOption,
        size: selectedSize,
        dates: selectedDates,
        total: totalPrice,
        paymentMethod: method
    };
    
    console.log('Procesando pago:', paymentData);
    
    // Simular procesamiento exitoso
    setTimeout(() => {
        closePaymentModal();
        showConfirmation();
    }, 1500);
}

// Validar número de tarjeta (simplificado)
function validateCardNumber(cardNumber) {
    const cleaned = cardNumber.replace(/\s/g, '');
    return cleaned.length >= 13 && cleaned.length <= 19 && /^\d+$/.test(cleaned);
}

// Validar fecha de expiración
function validateExpiryDate(expiryDate) {
    const [month, year] = expiryDate.split('/');
    if (!month || !year || month.length !== 2 || year.length !== 2) {
        return false;
    }
    
    const currentYear = new Date().getFullYear() % 100;
    const currentMonth = new Date().getMonth() + 1;
    
    const expMonth = parseInt(month);
    const expYear = parseInt(year);
    
    if (expYear > currentYear) {
        return true;
    } else if (expYear === currentYear && expMonth >= currentMonth) {
        return true;
    }
    
    return false;
}

// Mostrar confirmación de compra
function showConfirmation() {
    const message = currentOption === 'rent' 
        ? `¡Renta confirmada! Tu vestido será entregado el ${formatDisplayDate(selectedDates.eventDate)}. Recibirás un correo con los detalles.`
        : `¡Compra confirmada! Tu vestido será enviado en 5-7 días hábiles. Recibirás un correo con el código de seguimiento.`;
    
    alert(message);
    
    // Redirigir a la página principal después de 3 segundos
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 3000);
}

// Formatear fecha para mostrar
function formatDisplayDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Actualizar información del usuario
async function updateUserInfo() {
    try {
        const response = await fetch('/api/auth/user', {
            credentials: 'include'
        });
        
        if (response.ok) {
            const data = await response.json();
            if (data.isAuthenticated && data.user) {
                document.getElementById('userName').textContent = data.user.nombre || 'Usuario';
            }
        }
    } catch (error) {
        console.error('Error obteniendo información del usuario:', error);
    }
}

// Cerrar sesión
async function logout() {
    try {
        const response = await fetch('/api/auth/logout', {
            method: 'POST',
            credentials: 'include'
        });
        
        if (response.ok) {
            window.location.href = 'index.html';
        }
    } catch (error) {
        console.error('Error cerrando sesión:', error);
        alert('Error al cerrar sesión. Por favor, intenta nuevamente.');
    }
}

// Función para formatear número de tarjeta mientras se escribe
document.getElementById('cardNumber')?.addEventListener('input', function(e) {
    let value = e.target.value.replace(/\D/g, '');
    value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    e.target.value = value.substring(0, 19);
});

// Función para formatear fecha de expiración mientras se escribe
document.getElementById('expiryDate')?.addEventListener('input', function(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    e.target.value = value.substring(0, 5);
});

// Función para limitar CVV a 3 dígitos
document.getElementById('cvv')?.addEventListener('input', function(e) {
    this.value = this.value.replace(/\D/g, '').substring(0, 3);
});
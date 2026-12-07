var global = (function(){
    var object = {};
    object.jsonConfig = {};

    object.registerHandler = function() {
        jQuery(".eventSlot").sortable({
            connectWith: '.dropTarget',
            handle: ".event-portlet-header",
            cancel: ".event-portlet-toggle",
            placeholder: "event-portlet-placeholder ui-corner-all",
            receive: function(event, ui) {
                if (jQuery(this).children().length > 1) {
                    jQuery(ui.sender).sortable('cancel');
                } else {
                    global.moveToTimeslot(ui.item[0].id, jQuery(this).attr("data-room"), jQuery(this).attr("data-weekday"), jQuery(this).attr("data-timeslot"));
                }
            }
        }).disableSelection();
        jQuery(".events").sortable({
            connectWith: '.dropTarget',
            handle: ".event-portlet-header",
            cancel: ".event-portlet-toggle",
            placeholder: "event-portlet-placeholder ui-corner-all",
            receive: function(event, ui) {
                global.removeEventFromTimeslot(ui.item[0].id);
            }
        }).disableSelection();
        jQuery( ".event-portlet" )
            .addClass( "ui-widget ui-widget-content ui-helper-clearfix ui-corner-all" )
            .find( ".event-portlet-header" )
            .addClass( "ui-widget-header ui-corner-all" )
            .prepend( "<span class='ui-icon ui-icon-minusthick event-portlet-toggle'></span>");
        
        jQuery( ".event-portlet-toggle" ).on( "click", function() {
            var icon = jQuery( this );
            icon.toggleClass( "ui-icon-minusthick ui-icon-plusthick" );
            icon.closest( ".event-portlet" ).find( ".event-portlet-content" ).toggle();
        });
    }

    object.loadJson = function(json) {
        object.jsonConfig = json;
        for (var i = 0; i < object.jsonConfig["rooms"].length; i++) {
            var room = object.jsonConfig["rooms"][i];
            var roomId = room.replace(/\W/g,'_');
            var accordionId = "accordion" + roomId;
            var copiedRoom = jQuery('#copyableRoom').clone();
            copiedRoom.attr('id', roomId);
            jQuery("#insertRooms").parent().append("<div class=\"col-sm\">" + copiedRoom[0].outerHTML + "</div>");
            jQuery("#" + roomId + " .roomName").replaceWith(room);
            jQuery("#" + roomId + " .accordion").attr("id", accordionId);

            var isFirst = true;
            for (var j = 0; j < object.jsonConfig["weekdays"].length; j++) {
                var weekDay = object.jsonConfig["weekdays"][j];
                var weekDayId = (roomId + "weekday" + weekDay).replace(/\W/g,'_');
                var collapseWeekDayId = "collapse" + weekDayId;
                var headingWeekDayId = "heading" + weekDayId;
                
                var copiedCard = jQuery('#copyableCard').clone();
                
                copiedCard.attr('id', weekDayId);
                jQuery("#" + accordionId).append(copiedCard[0].outerHTML);
                jQuery("#" + accordionId + " .weekdayName").replaceWith(weekDay);
                jQuery("#" + weekDayId + " .collapseButton").attr("data-target", "#" + collapseWeekDayId);
                jQuery("#" + weekDayId + " .collapseButton").attr("aria-controls", collapseWeekDayId);
                jQuery("#" + weekDayId + " .weekday").attr("id", headingWeekDayId);
                jQuery("#" + weekDayId + " .collapse").attr("id", collapseWeekDayId);
                jQuery("#" + weekDayId + " .collapse").attr("data-parent", "#" + accordionId);
                jQuery("#" + weekDayId + " .collapse").attr("aria-labelledby", headingWeekDayId);
                if (!isFirst) {
                    jQuery("#" + weekDayId + " .collapseButton").addClass('collapsed');
                    jQuery("#" + weekDayId + " .collapse").removeClass("show");
                }
                var isFirst = false;
                for (var k = 0; k < object.jsonConfig["timeslots"].length; k++) {
                    var timeSlot = object.jsonConfig["timeslots"][k];
                    var timeSlotId = (roomId + "weekday" + weekDay + "__" + timeSlot);
                    var copiedTimeSlot = jQuery('#copyableTimeSlot').clone();
                    copiedTimeSlot.attr('id', timeSlotId);
                    jQuery("#" + collapseWeekDayId + " .timeSlotContainer").append(copiedTimeSlot[0].outerHTML);
                    jQuery("#" + timeSlotId + " .timeslotName").replaceWith(timeSlot);
                    jQuery("#" + timeSlotId + " .eventSlot").attr("data-room", room);
                    jQuery("#" + timeSlotId + " .eventSlot").attr("data-weekday", weekDay);
                    jQuery("#" + timeSlotId + " .eventSlot").attr("data-timeslot", timeSlot);
                }
            }
        }

        for (var eventId in object.jsonConfig["events"]) {
            var event = object.jsonConfig["events"][eventId];
            var eventName = event["name"];
            var eventSpeaker = event["speaker"];
            var copiedEvent = jQuery('#copyableEvent').clone();
            copiedEvent.attr('id', eventId);

            if (event["timeslot"]) {
                jQuery(".eventSlot[data-room='" + event["timeslot"]["room"]+ "'][data-weekday='" + event["timeslot"]["weekday"] + "'][data-timeslot='" + event["timeslot"]["timeslot"] + "']").append(copiedEvent[0].outerHTML);
            } else {
                jQuery(".events").append(copiedEvent[0].outerHTML);
            }
            jQuery("#" + eventId + " .event-portlet-header").text(eventName);
            jQuery("#" + eventId + " .event-portlet-content").text(eventSpeaker);
            
        }
        object.registerHandler();
    };
    
    

    object.moveToTimeslot = function(eventId, room, weekday, timeslot){
        object.jsonConfig["events"][eventId]["timeslot"] = {"room" : room, "weekday" : weekday, "timeslot" : timeslot};
    };


    object.removeEventFromTimeslot = function(eventId){
        delete object.jsonConfig["events"][eventId]["timeslot"];
    };


    return object;
})();

function handleFiles(files){
    var reader = new FileReader();
    reader.onload = function(event){
        var textFromFile = event.target.result;
        global.loadJson(JSON.parse(textFromFile));
    };
    reader.readAsText(files[0]);
};

function downloadConfig(){
    var element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(JSON.stringify(global.jsonConfig)));
    element.setAttribute('download', "config.json");
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
};

function show(id){
    jQuery(".tab").hide();
    jQuery("#"+id).show();
};


jQuery(document).ready(function(){

});
function broken( {


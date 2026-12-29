import Toybox.Activity;
import Toybox.Lang;
import Toybox.WatchUi;
import Toybox.Attention;

class HeartbeatMonitorView extends WatchUi.SimpleDataField {

    var previousZone = 0;

    function initialize() {
        SimpleDataField.initialize();
        label = "Heart Rate";
    }

    function compute(info as Activity.Info) {
        var heartRate = info.currentHeartRate;

        if (heartRate == null) {
            return "Waiting...";
        }

        var zone = 1;
        var message = "Let's get moving!";

        if (heartRate >= 160) {
            zone = 4;
            message = "BEAST MODE!";
        } else if (heartRate >= 140) {
            zone = 3;
            message = "TIME TO GET INTENSE!";
        } else if (heartRate >= 120) {
            zone = 2;
            message = "Keep pushing!";
        }

        if (zone != previousZone) {
            Attention.vibrate([
                new Attention.VibeProfile(100, 500)
            ]);
        }

        previousZone = zone;

        return message;
    }
}
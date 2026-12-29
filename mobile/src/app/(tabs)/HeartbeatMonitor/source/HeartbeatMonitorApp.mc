import Toybox.Application;
import Toybox.WatchUi;

class HeartbeatMonitorApp extends Application.AppBase {

    function initialize() {
        AppBase.initialize();
    }

    function getInitialView() {
        return [new HeartbeatMonitorView()];
    }
}
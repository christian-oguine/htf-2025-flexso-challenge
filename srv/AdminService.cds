using { flexso.cap.htf as my } from '../db/schema';

service AdminService @(path:'/odata/v4/admin') {

  // Symbol translation app *************************************************************
  entity Symbols as projection on my.Symbol
    actions {
      action translateSymbolBound();
    };

  entity SymbolTranslations as projection on my.SymbolTranslation;
  entity Languages          as projection on my.Language;

  // Base repair ************************************************************************
  entity ProductCamera as projection on my.ProductCamera
    actions { action produce(); };

  entity Materials as projection on my.Material
    actions { action order(amount: Int16, id: UUID); };

  entity Production  as projection on my.Production;

  entity Installation as projection on my.Installation
    actions { action replace(id: UUID); };

  entity State as projection on my.State;

  // Sonar app **************************************************************************
  entity Sonar             as projection on my.Sonar;
  entity SubnauticLocation as projection on my.SubnauticLocation;
  entity SonarType         as projection on my.SonarType;

  // Security Overview ******************************************************************
  entity CameraImages as projection on my.CameraImages;

  // Helper functions used by Security Overview
  function checkCameraAvailability() returns Boolean;
  function getCamerarecordingIdForLocation(location: UUID) returns UUID;
}
